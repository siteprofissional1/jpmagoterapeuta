/**
 * ============================================================================
 * JP MAGO & TERAPEUTA — INTERATIVIDADE DA PÁGINA DE PODCASTS (/podcasts/)
 * Filtra em tempo real por tema, título ou nome do podcast os episódios já
 * presentes no HTML inicial (mantendo acessibilidade e SEO nativos).
 * ============================================================================
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var searchInput = document.getElementById('podcastSearch');
    var cards = Array.prototype.slice.call(document.querySelectorAll('#podcastCatalog .video-card'));
    var countEl = document.getElementById('podcastCount');
    var emptyEl = document.getElementById('podcastEmptyState');

    if (!cards.length) return;

    function normalizeText(str) {
      return (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function applyFilter() {
      var query = normalizeText(searchInput ? searchInput.value.trim() : '');
      var visibleCount = 0;

      cards.forEach(function (card) {
        var title = normalizeText(card.getAttribute('data-title'));
        var channel = normalizeText(card.getAttribute('data-channel'));
        var shouldShow = !query || title.indexOf(query) !== -1 || channel.indexOf(query) !== -1;

        card.hidden = !shouldShow;
        if (shouldShow) visibleCount += 1;
      });

      if (countEl) {
        countEl.textContent =
          visibleCount === cards.length
            ? cards.length + ' episódios'
            : visibleCount + ' de ' + cards.length + ' episódios';
      }

      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    // Botão "Reproduzir aqui" ativa a fachada leve do respectivo vídeo
    document.querySelectorAll('.video-play-link[data-target-video]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.video-card, .podcast-card');
        if (!card) return;
        var facade = card.querySelector('.yt-facade');
        if (facade) facade.click();
      });
    });

    applyFilter();
  });
})();
