/**
 * ============================================================================
 * JP MAGO & TERAPEUTA — CONFIGURAÇÃO CENTRAL DE CURSOS, AULONAS E CHECKOUT
 * ============================================================================
 * COMO USAR NO FUTURO (HOTMART / KIWIFY / EDUZZ / OUTRA PLATAFORMA):
 *
 * 1. HOJE (enquanto checkoutRegular e checkoutPortal estiverem vazios ""):
 *    - Todos os botões de compra abrem automaticamente o WhatsApp do João
 *      com mensagem personalizada informando o nome exato do curso/aulona.
 *    - Nas 12 Datas Portais (01/01, 02/02, 03/03 ... até 12/12, horário de
 *      Brasília), a página ativa sozinha o Modo Portal (banner + contador +
 *      preço promocional) e adiciona "(Promoção Portal DD/MM)" na mensagem.
 *
 * 2. NO FUTURO (quando criar os links de checkout na Hotmart):
 *    - Basta colar o link do checkout normal em `checkoutRegular`
 *      e o link do checkout promocional (ou com cupom) em `checkoutPortal`.
 *    - Não precisa editar nenhum dos 14 arquivos HTML!
 *    - Nos dias normais o botão abre `checkoutRegular` (R$ 530 / R$ 89).
 *    - Nos dias portais (1/1 até 12/12) o botão troca sozinho para
 *      `checkoutPortal` (R$ 440 / R$ 71).
 *
 * 3. COMO TESTAR A PROMOÇÃO EM QUALQUER DIA DO ANO:
 *    - Adicione `?portal=1` no final da URL (ou `?portal=12/12`, `?portal=07/07`).
 *    - Ex.: https://jpmagoterapeuta.com.br/ambiente-teste/cursos/?portal=1
 * ============================================================================
 */

(function () {
  'use strict';

  window.JP_CURSOS_CONFIG = {
    // Tabela oficial de preços (usada automaticamente nos dias normais e portais)
    prices: {
      curso: {
        regular: 'R$ 530',
        portal: 'R$ 440',
        economia: 'R$ 90'
      },
      aulona: {
        regular: 'R$ 89',
        portal: 'R$ 71',
        economia: 'R$ 18'
      }
    },

    // Texto padrão dos botões quando um link de checkout (ex.: Hotmart) estiver preenchido
    checkoutLabels: {
      regular: 'Comprar Agora →',
      portal: 'Comprar com Desconto Portal →'
    },

    // Catálogo centralizado — cole os links de checkout da Hotmart aqui quando estiverem prontos
    items: {
      // --- 9 CURSOS OFICIAIS (3 Presenciais + 6 Online) ---
      'sensibilidade-energetica': {
        tipo: 'curso',
        nome: 'Curso Sensibilidade Energética',
        checkoutRegular: '', // Ex.: 'https://pay.hotmart.com/XXXXXXXX'
        checkoutPortal: ''   // Ex.: 'https://pay.hotmart.com/XXXXXXXX?off=PORTAL'
      },
      'devas': {
        tipo: 'curso',
        nome: 'Curso Devas - Aliados Ocultos da Natureza',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      '7-raios-da-gfb': {
        tipo: 'curso',
        nome: 'Curso Uso Magístico dos 7 Raios da GFB',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'protecao-energetica': {
        tipo: 'curso',
        nome: 'Curso Proteção / Defesa Energética',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'tarot-oraculo-e-magia': {
        tipo: 'curso',
        nome: 'Curso Tarot - Oráculo e Magia',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'gestao-interior': {
        tipo: 'curso',
        nome: 'Curso Gestão Interior',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'casa-magica': {
        tipo: 'curso',
        nome: 'Curso Casa Mágica',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'cuidando-da-ancestralidade': {
        tipo: 'curso',
        nome: 'Curso Cuidando da Ancestralidade',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'poder-do-7': {
        tipo: 'curso',
        nome: 'Curso Poder do 7 - Setenário',
        checkoutRegular: '',
        checkoutPortal: ''
      },

      // --- 5 AULONAS PRÁTICAS ---
      'alquimia-psiquica': {
        tipo: 'aulona',
        nome: 'Aulona Alquimia Psíquica',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      '4-elementos': {
        tipo: 'aulona',
        nome: 'Aulona 4 Elementos',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'pratica-energetica-cotidiana': {
        tipo: 'aulona',
        nome: 'Aulona Prática Energética Cotidiana',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      '7-linhas-de-umbanda': {
        tipo: 'aulona',
        nome: 'Aulona 7 Linhas de Umbanda',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'lidando-com-o-caos': {
        tipo: 'aulona',
        nome: 'Aulona Lidando com o Caos',
        checkoutRegular: '',
        checkoutPortal: ''
      },

      // --- 3 COMBOS ---
      'combo-tarot-7-linhas': {
        tipo: 'combo',
        nome: 'Combo Curso Tarot + Aulão 7 Linhas',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'combo-gestao-4-elementos': {
        tipo: 'combo',
        nome: 'Combo Curso Gestão Interior + 4 Elementos',
        checkoutRegular: '',
        checkoutPortal: ''
      },
      'combo-ancestralidade-casa-magica': {
        tipo: 'combo',
        nome: 'Combo Ancestralidade + Casa Mágica (R$ 251)',
        checkoutRegular: '',
        checkoutPortal: ''
      }
    }
  };
})();
