// icons.js — Registre centralisé d'icônes SVG Material Symbols Outlined
// Auteur : MTF Karukera | Licence : MPL-2.0
// Chargé après utils.js — expose window.MM.icons sans innerHTML (strictement conforme CSP MV3).

'use strict';

(function () {
  window.MM = window.MM || {};

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * Tracés officiels Google Material Symbols Outlined (24dp, viewBox 0 -960 960 960).
   * Garantit une harmonie de trait et d'épaisseur 1:1 avec l'interface native de Gemini Notebook.
   */
  const ICON_PATHS = {
    picture_as_pdf:
      'M360-460h40v-80h40q17 0 28.5-11.5T480-580v-40q0-17-11.5-28.5T440-660h-80v200Zm40-120v-40h40v40h-40Zm120 120h80q17 0 28.5-11.5T640-500v-120q0-17-11.5-28.5T600-660h-80v200Zm40-40v-120h40v120h-40Zm120 40h40v-80h40v-40h-40v-40h40v-40h-80v200ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-560h80v560h560v80H160Zm160-720v480-480Z',
    content_paste:
      'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h167q11-35 43-57.5t70-22.5q40 0 71.5 22.5T594-840h166q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560h-80v120H280v-120h-80v560Zm308.5-571.5Q520-783 520-800t-11.5-28.5Q497-840 480-840t-28.5 11.5Q440-817 440-800t11.5 28.5Q463-760 480-760t28.5-11.5Z'
  };

  /**
   * Crée un élément SVG Material Symbols Outlined de manière sécurisée (createElementNS).
   *
   * @param {string} name - Nom de l'icône dans ICON_PATHS (ex: 'picture_as_pdf', 'content_paste').
   * @param {Object} [options={}] - Options d'affichage.
   * @param {number} [options.size=20] - Largeur et hauteur en pixels.
   * @returns {SVGElement} L'élément SVG prêt à être inséré dans un bouton.
   */
  function createIcon(name, options = {}) {
    const size = typeof options.size === 'number' && options.size > 0 ? options.size : 20;
    const pathData = ICON_PATHS[name];

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 -960 960 960');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'block';
    svg.style.pointerEvents = 'none';
    svg.style.flexShrink = '0';

    if (pathData) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', pathData);
      svg.appendChild(path);
    } else {
      console.warn(`[MM] Icône SVG introuvable dans le registre : "${name}"`);
    }

    return svg;
  }

  /**
   * Synchronise les dimensions d'un bouton d'action injecté sur le bouton natif Google adjacent
   * afin de garantir un alignement circulaire parfait sur Desktop et Mobile.
   *
   * @param {Element} targetBtn - Le bouton Magic Manager à dimensionner.
   * @param {Element} referenceBtn - Le bouton natif voisin pris comme référence.
   */
  function syncActionButtonMetrics(targetBtn, referenceBtn) {
    if (!(targetBtn instanceof Element) || !(referenceBtn instanceof Element) || !referenceBtn.isConnected) {
      return;
    }

    const rect = referenceBtn.getBoundingClientRect();
    if (rect.height >= 32 && rect.height <= 44) {
      const dim = Math.round(rect.height) + 'px';
      targetBtn.style.width = dim;
      targetBtn.style.height = dim;
    }
  }

  window.MM.icons = {
    createIcon: createIcon,
    syncActionButtonMetrics: syncActionButtonMetrics,
    ICON_PATHS: ICON_PATHS
  };
})();
