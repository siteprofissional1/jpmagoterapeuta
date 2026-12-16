/**
 * ============================================================================
 * JP MAGO & TERAPEUTA — INTERATIVIDADE DAS TRILHAS DE ESTUDO (/cursos/)
 * Controla as abas acessíveis (ARIA tablist) que alternam entre:
 * - Trilha Completa Unificada
 * - Trilha das Aulas (Aulonas)
 * - Trilha dos Cursos
 * ============================================================================
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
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
  });
})();
