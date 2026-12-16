/**
 * ============================================================================
 * JP MAGO & TERAPEUTA — MOTOR DE CURSOS, TRILHAS, DATAS PORTAIS E CHECKOUT
 * ============================================================================
 * Responsabilidades:
 * 1. Abas acessíveis (ARIA tablist) das 3 Trilhas de Estudo na página /cursos/.
 * 2. Detecção automática das 12 Datas Portais (01/01, 02/02 ... 12/12) no
 *    fuso horário oficial de Brasília (America/Sao_Paulo), com suporte ao
 *    modo de pré-visualização via query string (?portal=1 ou ?portal=DD/MM).
 * 3. Exibição exclusiva do preço regular nos dias normais e revelação
 *    automática do banner, contador regressivo até 23h59 e preço promocional
 *    somente nos dias portais.
 * 4. Roteamento centralizado de botões de compra via JP_CURSOS_CONFIG:
 *    usa WhatsApp personalizado hoje e alterna automaticamente para links
 *    de checkout (ex.: Hotmart) assim que forem preenchidos em cursos-config.js.
 * ============================================================================
 */

(function () {
  'use strict';

  var TIMEZONE = 'America/Sao_Paulo';

  /**
   * Obtém data e hora atuais no fuso horário de Brasília (America/Sao_Paulo).
   */
  function getBrasiliaDateParts() {
    var now = new Date();
    try {
      var formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      var parts = {};
      formatter.formatToParts(now).forEach(function (p) {
        if (p.type !== 'literal') {
          parts[p.type] = parseInt(p.value, 10);
        }
      });
      return {
        year: parts.year,
        month: parts.month,
        day: parts.day,
        hour: parts.hour === 24 ? 0 : parts.hour,
        minute: parts.minute,
        second: parts.second
      };
    } catch (err) {
      // Fallback seguro para UTC-3 caso Intl.DateTimeFormat não suporte timeZone
      var utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      var brt = new Date(utcMs - 3 * 3600000);
      return {
        year: brt.getFullYear(),
        month: brt.getMonth() + 1,
        day: brt.getDate(),
        hour: brt.getHours(),
        minute: brt.getMinutes(),
        second: brt.getSeconds()
      };
    }
  }

  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  /**
   * Verifica se hoje é uma Data Portal real (01/01 até 12/12 em Brasília)
   * ou se o visitante ativou o modo de pré-visualização (?portal=1 ou ?portal=07/07).
   */
  function detectPortalState() {
    var brt = getBrasiliaDateParts();
    var isRealPortal = brt.month >= 1 && brt.month <= 12 && brt.day === brt.month;
    var previewParam = null;

    try {
      var params = new URLSearchParams(window.location.search);
      previewParam = params.get('portal');
    } catch (err) {
      previewParam = null;
    }

    if (isRealPortal) {
      return {
        active: true,
        isPreview: false,
        previewParam: null,
        label: pad2(brt.day) + '/' + pad2(brt.month),
        shortLabel: brt.day + '/' + brt.month
      };
    }

    // Suporte a pré-visualização: ?portal=1, ?portal=true ou ?portal=12/12
    if (previewParam && previewParam !== '0' && previewParam.toLowerCase() !== 'false') {
      var customMatch = previewParam.match(/^(\d{1,2})\/(\d{1,2})$/);
      var pDay = customMatch ? parseInt(customMatch[1], 10) : (brt.day <= brt.month ? brt.month : (brt.month % 12) + 1);
      var pMonth = customMatch ? parseInt(customMatch[2], 10) : pDay;
      if (pDay < 1 || pDay > 12 || pMonth < 1 || pMonth > 12) {
        pDay = 1;
        pMonth = 1;
      }
      return {
        active: true,
        isPreview: true,
        previewParam: previewParam,
        label: pad2(pDay) + '/' + pad2(pMonth),
        shortLabel: pDay + '/' + pMonth
      };
    }

    return {
      active: false,
      isPreview: false,
      previewParam: null,
      label: '',
      shortLabel: ''
    };
  }

  /**
   * Calcula o tempo restante até 23:59:59 no horário de Brasília.
   */
  function formatCountdownToMidnightBrt() {
    var brt = getBrasiliaDateParts();
    var secondsElapsed = brt.hour * 3600 + brt.minute * 60 + brt.second;
    var remaining = Math.max(0, 86399 - secondsElapsed);
    var hh = Math.floor(remaining / 3600);
    var mm = Math.floor((remaining % 3600) / 60);
    var ss = remaining % 60;
    return pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss);
  }

  /**
   * Mantém o parâmetro ?portal=... nos links internos de /cursos/ durante
   * o modo de pré-visualização para facilitar testes de navegação completa.
   */
  function preservePreviewAcrossCourseLinks(previewParam) {
    if (!previewParam) return;
    document.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        return;
      }
      // Preserva o preview apenas em links internos da área de cursos
      var isCourseInternal =
        href.indexOf('./') === 0 ||
        href === '../' ||
        href.indexOf('../#') === 0 ||
        (href.indexOf('../') === 0 && href.indexOf('../../') !== 0);
      if (!isCourseInternal) return;

      var hashIdx = href.indexOf('#');
      var base = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
      var hash = hashIdx >= 0 ? href.slice(hashIdx) : '';
      var sep = base.indexOf('?') >= 0 ? '&' : '?';
      link.setAttribute('href', base + sep + 'portal=' + encodeURIComponent(previewParam) + hash);
    });
  }

  /**
   * Aplica a interface do Modo Portal quando hoje for uma Data Portal (ou ?portal=1).
   * Nos dias normais, mantém a página 100% no preço regular sem exibir o valor promocional.
   */
  function applyPortalMode(portalState) {
    if (!portalState.active) {
      document.body.classList.remove('portal-active');
      return;
    }

    document.body.classList.add('portal-active');

    // Revela todos os elementos exclusivos das Datas Portais
    document.querySelectorAll('.portal-only').forEach(function (el) {
      el.hidden = false;
    });

    // Oculta elementos exclusivos de dias normais (ex.: badges/textos sem promoção)
    document.querySelectorAll('.normal-only').forEach(function (el) {
      el.hidden = true;
    });

    // Preenche a data do portal atual (ex.: 12/12) em todos os placeholders
    document.querySelectorAll('[data-portal-date]').forEach(function (el) {
      el.textContent = portalState.label;
    });

    // Exibe selo discreto de pré-visualização apenas quando aberto via ?portal=1 fora da data real
    if (portalState.isPreview) {
      document.querySelectorAll('[data-portal-preview-badge]').forEach(function (el) {
        el.hidden = false;
      });
      preservePreviewAcrossCourseLinks(portalState.previewParam);
    }

    // Substitui textos dinâmicos que possuem versão específica para dia portal
    document.querySelectorAll('[data-portal-text]').forEach(function (el) {
      var tpl = el.getAttribute('data-portal-text') || '';
      el.textContent = tpl.replace(/\{PORTAL\}/g, portalState.label);
    });

    // Inicia contador regressivo ao vivo até 23:59:59 (Brasília)
    var countdownEls = document.querySelectorAll('[data-portal-countdown]');
    if (countdownEls.length) {
      var updateCountdown = function () {
        var formatted = formatCountdownToMidnightBrt();
        countdownEls.forEach(function (el) {
          el.textContent = formatted;
        });
      };
      updateCountdown();
      window.setInterval(updateCountdown, 1000);
    }
  }

  /**
   * Conecta todos os botões de compra (data-checkout-slug) à configuração
   * centralizada em JP_CURSOS_CONFIG:
   * - Se houver URL de checkout preenchida (ex.: Hotmart), redireciona para ela.
   * - Se estiver vazia (hoje), mantém o WhatsApp personalizado e acrescenta
   *   a identificação do Portal DD/MM automaticamente nos dias promocionais.
   */
  function applyCheckoutRouting(portalState) {
    var config = window.JP_CURSOS_CONFIG;
    var siteConfig = window.JP_SITE_CONFIG;
    if (!config || !config.items) return;

    document.querySelectorAll('a[data-checkout-slug]').forEach(function (link) {
      var slug = link.getAttribute('data-checkout-slug');
      var item = config.items[slug];
      if (!item) return;

      var checkoutUrl = portalState.active
        ? (item.checkoutPortal || item.checkoutRegular || '').trim()
        : (item.checkoutRegular || '').trim();

      if (checkoutUrl) {
        // Modo Checkout Direto (ex.: Hotmart / Kiwify / Eduzz)
        link.setAttribute('href', checkoutUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.setAttribute('data-track', 'checkout_click');

        if (link.getAttribute('data-keep-label') !== 'true') {
          var label = portalState.active
            ? config.checkoutLabels.portal
            : config.checkoutLabels.regular;
          link.textContent = label;
        }
        return;
      }

      // Modo WhatsApp (padrão atual): atualiza mensagem se for Data Portal
      if (portalState.active && siteConfig && typeof siteConfig.buildWhatsAppUrl === 'function') {
        var baseMessage =
          link.getAttribute('data-wa-message') ||
          'Oi, vim pelo site na página ' + item.nome + ' e gostaria de mais informações.';

        if (baseMessage.indexOf('Promoção Portal') === -1) {
          var portalMessage = baseMessage.replace(
            /\s+e gostaria de mais informações\.?$/i,
            ' (Promoção Portal ' + portalState.label + ') e gostaria de mais informações.'
          );
          link.setAttribute('href', siteConfig.buildWhatsAppUrl(portalMessage));
        }

        var portalBtnLabel = link.getAttribute('data-portal-cta-label');
        if (portalBtnLabel) {
          link.textContent = portalBtnLabel.replace(/\{PORTAL\}/g, portalState.label);
        }
      }
    });
  }

  /**
   * Inicializa abas acessíveis (ARIA tablist) das 3 Trilhas de Estudo (/cursos/).
   */
  function initStudyTrailTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.trail-tab[role="tab"]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.trail-panel[role="tabpanel"]'));

    if (!tabs.length || !panels.length) return;

    function activateTab(selectedTab) {
      var targetId = selectedTab.getAttribute('aria-controls');

      tabs.forEach(function (tab) {
        var isCurrent = tab === selectedTab;
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        tab.setAttribute('tabindex', isCurrent ? '0' : '-1');
      });

      panels.forEach(function (panel) {
        panel.hidden = panel.id !== targetId;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab);
      });

      // Suporte à navegação por setas do teclado (acessibilidade WCAG)
      tab.addEventListener('keydown', function (e) {
        var nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex]);
          tabs[nextIndex].focus();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initStudyTrailTabs();
    var portalState = detectPortalState();
    applyPortalMode(portalState);
    applyCheckoutRouting(portalState);
  });
})();
