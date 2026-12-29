/**
 * ============================================================================
 * JP MAGO & TERAPEUTA — SCRIPT GLOBAL COMPARTILHADO
 * Centraliza:
 * - Configuração oficial de contatos e link padronizado do WhatsApp
 * - Captura passiva de parâmetros UTM para mensuração futura (GA4/GTM/Meta)
 * - Menu mobile acessível, scroll do header, FAQ accordion e carrossel
 * - Fachada leve para vídeos do YouTube (Lite YouTube Embed)
 * ============================================================================
 */

(function () {
  'use strict';

  /**
   * Configuração oficial centralizada do site.
   * As mensagens do WhatsApp são personalizadas por página (e por card específico
   * quando houver data-wa-message) para identificar a origem do contato.
   */
  var PAGE_LABELS = Object.freeze({
    institucional: 'Inicial',
    bio: 'Links (Bio)',
    harmony: 'Tratamento Harmony',
    fortune: 'Tratamento Fortune',
    arcano: 'Aconselhamento Arcano',
    rituais: 'Rituais Coletivos',
    cursos: 'Cursos e Aulonas',
    'curso-sensibilidade-energetica': 'Curso Sensibilidade Energética',
    'curso-protecao-energetica': 'Curso Proteção Energética',
    'curso-tarot-oraculo-e-magia': 'Curso Tarot - Oráculo e Magia',
    'curso-gestao-interior': 'Curso Gestão Interior',
    'curso-devas': 'Curso Devas - Aliados Ocultos da Natureza',
    'curso-7-raios-da-gfb': 'Curso Uso Magístico dos 7 Raios da GFB',
    'curso-casa-magica': 'Curso Casa Mágica',
    'curso-cuidando-da-ancestralidade': 'Curso Cuidando da Ancestralidade',
    'curso-poder-do-7': 'Curso Poder do 7 - Setenário',
    'aulona-alquimia-psiquica': 'Aulona Alquimia Psíquica',
    'aulona-4-elementos': 'Aulona 4 Elementos',
    'aulona-pratica-energetica-cotidiana': 'Aulona Prática Energética Cotidiana',
    'aulona-7-linhas-de-umbanda': 'Aulona 7 Linhas de Umbanda',
    'aulona-lidando-com-o-caos': 'Aulona Lidando com o Caos',
    podcasts: 'Podcasts e Entrevistas',
    'apometria-em-ourinhos': 'Apometria em Ourinhos',
    'constelacao-familiar-em-ourinhos': 'Constelação Familiar em Ourinhos',
    'eft-em-ourinhos-emotional-freedom-techniques': 'EFT em Ourinhos',
    'mesa-radionica-em-ourinhos': 'Mesa Radiônica em Ourinhos',
    'reiki-em-ourinhos': 'Reiki em Ourinhos',
    'terapia-holistica-em-ourinhos': 'Terapia Holística em Ourinhos',
    '404': 'Não Encontrada (404)'
  });

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/5514997908367?text=' + encodeURIComponent(message);
  }

  window.JP_SITE_CONFIG = Object.freeze({
    brandName: 'João Palma — JP Mago & Terapeuta',
    whatsappDisplay: '(14) 99790-8367',
    whatsappNumber: '5514997908367',
    whatsappUrl: buildWhatsAppUrl('Oi, vim pelo site e gostaria de mais informações.'),
    pageLabels: PAGE_LABELS,
    buildWhatsAppUrl: buildWhatsAppUrl,
    email: 'joaopalmamagoterapeuta@gmail.com',
    address: 'R. Nove de Julho, 582 — 9º andar, Sala 92 — Centro, Ourinhos - SP, 19900-071',
    mapsUrl: 'https://maps.app.goo.gl/bk4J22eMi56esuYB7',
    socials: {
      instagram: 'https://www.instagram.com/jpmagoterapeuta/',
      youtube: 'https://www.youtube.com/@Jo%C3%A3oPalmaMagoTerapeuta',
      tiktok: 'https://www.tiktok.com/@jpmagoterapeuta6',
      facebookPro: 'https://www.facebook.com/profile.php?id=61582059104749'
    }
  });

  /**
   * Captura parâmetros UTM da URL e armazena apenas na sessão atual do navegador
   * (sem cookies invasivos e sem modificar o link/mensagem do WhatsApp).
   */
  function captureUtmParams() {
    try {
      var params = new URLSearchParams(window.location.search);
      var utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
      var stored = JSON.parse(sessionStorage.getItem('jp_utm_context') || '{}');
      var updated = false;

      utmKeys.forEach(function (key) {
        var val = params.get(key);
        if (val) {
          stored[key] = val.slice(0, 120);
          updated = true;
        }
      });

      if (updated) {
        stored.landing_page = window.location.pathname;
        sessionStorage.setItem('jp_utm_context', JSON.stringify(stored));
      }
      return stored;
    } catch (err) {
      return {};
    }
  }

  var utmContext = captureUtmParams();

  /**
   * Disparador de eventos preparado para futuras integrações com GTM, GA4 e Meta Pixel.
   * Só envia eventos se o respectivo provedor já estiver carregado na página.
   * Não envia dados pessoais (PII).
   */
  window.jpTrackEvent = function jpTrackEvent(eventName, details) {
    var payload = Object.assign(
      {
        event: eventName,
        page_path: window.location.pathname,
        page_title: document.title
      },
      utmContext,
      details || {}
    );

    // Google Tag Manager (dataLayer)
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(payload);
    }

    // Google Analytics 4 (gtag)
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }

    // Meta Pixel (fbq) — usa trackCustom para eventos personalizados
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, payload);
    }
  };

  /**
   * Inicializa comportamento do cabeçalho fixo ao rolar a página.
   */
  function initHeaderScroll() {
    var header = document.getElementById('siteHeader');
    if (!header) return;

    function onScroll() {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /**
   * Inicializa menu mobile acessível com suporte a teclado (Escape) e ARIA.
   */
  function initMobileMenu() {
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    function setOpen(isOpen) {
      menu.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () {
      var currentlyOpen = menu.classList.contains('open');
      setOpen(!currentlyOpen);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /**
   * Inicializa acordeões de FAQ acessíveis.
   */
  function initFaqAccordions() {
    document.querySelectorAll('.faq-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = trigger.closest('.faq-item');
        if (!item) return;
        var list = item.parentElement;
        var willOpen = !item.classList.contains('open');

        if (list) {
          list.querySelectorAll('.faq-item.open').forEach(function (openItem) {
            openItem.classList.remove('open');
            var openBtn = openItem.querySelector('.faq-trigger');
            if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
          });
        }

        item.classList.toggle('open', willOpen);
        trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });
  }

  /**
   * Inicializa revelação discreta de elementos ao entrar na viewport.
   */
  function initRevealObserver() {
    var elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach(function (el) { observer.observe(el); });
  }

  /**
   * Inicializa fachadas leves do YouTube (Lite YouTube Embed).
   * Carrega o iframe youtube-nocookie.com apenas quando o usuário clica.
   */
  function initYouTubeFacades() {
    document.querySelectorAll('.yt-facade[data-video-id]').forEach(function (facade) {
      if (facade.dataset.bound === 'true') return;
      facade.dataset.bound = 'true';

      function activateVideo() {
        if (facade.dataset.loaded === 'true') return;
        facade.dataset.loaded = 'true';

        var videoId = facade.getAttribute('data-video-id');
        var title = facade.getAttribute('data-video-title') || 'Vídeo de João Palma no YouTube';

        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
        iframe.title = title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.loading = 'eager';

        facade.innerHTML = '';
        facade.appendChild(iframe);

        window.jpTrackEvent('video_play', {
          video_id: videoId,
          video_title: title,
          location: facade.getAttribute('data-track-location') || 'video_facade'
        });
      }

      facade.addEventListener('click', activateVideo);
      facade.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateVideo();
        }
      });
    });
  }

  /**
   * Inicializa carrossel de depoimentos quando existir na página.
   */
  function initCarousels() {
    document.querySelectorAll('[data-carousel-track]').forEach(function (track) {
      var wrap = track.closest('.testimonial-carousel-root') || track.parentElement.parentElement;
      var dotsEl = wrap ? wrap.querySelector('[data-carousel-dots]') : null;
      var cards = track.querySelectorAll('.testi-card');
      if (!cards.length) return;

      if (dotsEl) {
        dotsEl.innerHTML = '';
        cards.forEach(function (_, idx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
          dot.setAttribute('aria-label', 'Ver depoimento ' + (idx + 1));
          dot.addEventListener('click', function () {
            track.scrollTo({ left: cards[idx].offsetLeft - 24, behavior: 'smooth' });
          });
          dotsEl.appendChild(dot);
        });

        track.addEventListener('scroll', function () {
          var dots = dotsEl.querySelectorAll('.carousel-dot');
          var closest = 0;
          var minDist = Infinity;
          cards.forEach(function (card, idx) {
            var dist = Math.abs(card.offsetLeft - track.scrollLeft - 24);
            if (dist < minDist) {
              minDist = dist;
              closest = idx;
            }
          });
          dots.forEach(function (dot, idx) {
            dot.classList.toggle('active', idx === closest);
          });
        }, { passive: true });
      }

      // Suporte a arraste com mouse em desktop
      var isDragging = false;
      var startX = 0;
      var scrollStart = 0;

      track.addEventListener('mousedown', function (e) {
        isDragging = true;
        startX = e.pageX;
        scrollStart = track.scrollLeft;
        track.classList.add('grabbing');
      });

      window.addEventListener('mousemove', function (e) {
        if (!isDragging) return;
        track.scrollLeft = scrollStart - (e.pageX - startX);
      });

      window.addEventListener('mouseup', function () {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('grabbing');
      });
    });
  }

  /**
   * Liga delegação de eventos de cliques rastreáveis (WhatsApp, redes, Maps, e-mail, etc.).
   * Também dispara eventos de visualização de páginas estratégicas (harmony_view / arcano_view).
   */
  function initTrackingDelegation() {
    var pageEvent = document.body.getAttribute('data-page-event');
    if (pageEvent) {
      window.jpTrackEvent(pageEvent, {
        service_name: document.body.getAttribute('data-service') || ''
      });
    }

    document.addEventListener('click', function (e) {
      var target = e.target.closest('a[data-track], button[data-track]');
      if (!target) return;

      var eventName = target.getAttribute('data-track');
      window.jpTrackEvent(eventName, {
        button_location: target.getAttribute('data-track-location') || 'unspecified',
        service_name: target.getAttribute('data-service') || document.body.getAttribute('data-service') || '',
        destination: target.getAttribute('href') || ''
      });
    });
  }

  /**
   * Garante integridade global dos links de WhatsApp preservando a mensagem
   * personalizada de cada página (ou do atributo data-wa-message do botão).
   */
  function enforceStandardWhatsAppLinks() {
    var bodyService = document.body.getAttribute('data-service') || '';
    var pageLabel = PAGE_LABELS[bodyService];
    var defaultMessage = pageLabel
      ? 'Oi, vim pelo site na página ' + pageLabel + ' e gostaria de mais informações.'
      : 'Oi, vim pelo site e gostaria de mais informações.';

    document.querySelectorAll('a[href*="wa.me/"]').forEach(function (link) {
      var customMessage = link.getAttribute('data-wa-message');
      var message = customMessage || defaultMessage;
      link.setAttribute('href', buildWhatsAppUrl(message));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    enforceStandardWhatsAppLinks();
    initHeaderScroll();
    initMobileMenu();
    initFaqAccordions();
    initRevealObserver();
    initYouTubeFacades();
    initCarousels();
    initTrackingDelegation();
  });
})();
