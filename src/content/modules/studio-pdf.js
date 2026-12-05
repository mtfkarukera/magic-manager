// studio-pdf.js — Export PDF propre & support LaTeX des Notes et Rapports du Studio
// Auteur : MTF Karukera | Licence : MPL-2.0
// Dépendances : window.MM (utils.js, icons.js, dialogs.js) — zéro innerHTML, 100 % CSP MV3.

'use strict';

(function () {
  const { t, createElement } = window.MM;

  // ═══════════════════════════════════════════════════════════════════════
  // Constantes & État interne
  // ═══════════════════════════════════════════════════════════════════════

  /** Clé de stockage de la préférence de citations pour l'export PDF Studio */
  const PREF_KEEP_CITATIONS = 'mm_studioPdf_keepCitations';

  /** Fonction de nettoyage de la session d'impression active (idempotence) */
  let activePrintCleanup = null;

  // ═══════════════════════════════════════════════════════════════════════
  // Utilitaires de détection DOM (Notes & Rapports uniquement)
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Vérifie qu'un élément DOM est physiquement visible à l'écran.
   * Indispensable en mode mobile (onglets Angular) où les panneaux inactifs restent dans le DOM.
   *
   * @param {Element|null} el
   * @returns {boolean}
   */
  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.offsetParent !== null) return true;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /**
   * Vérifie si un texte extrait correspond à une ligature d'icône ou libellé parasite.
   *
   * @param {string} text
   * @returns {boolean}
   */
  function isNoiseTitleText(text) {
    const lower = (text || '').trim().toLowerCase();
    return (
      !lower ||
      lower === 'delete' ||
      lower === 'delete_outline' ||
      lower === 'delete_forever' ||
      lower === 'arrow_back' ||
      lower === 'close' ||
      lower === 'more_vert'
    );
  }

  /**
   * Recherche le bouton de suppression natif (corbeille) d'une note ouverte.
   *
   * @param {Element} noteContainer
   * @returns {Element|null}
   */
  function findNoteDeleteButton(noteContainer) {
    if (!noteContainer) return null;

    const byAttr = noteContainer.querySelector(
      "button.note-editor-delete-button, button[aria-label*='Delete' i], button[aria-label*='Supprim' i], button[mattooltip*='Delete' i], button[mattooltip*='Supprim' i], .delete-button"
    );
    if (byAttr) return byAttr;

    const buttons = noteContainer.querySelectorAll('button');
    for (const btn of buttons) {
      const text = (btn.textContent || '').trim().toLowerCase();
      const label = (btn.getAttribute('aria-label') || btn.getAttribute('mattooltip') || '').toLowerCase();
      if (
        text === 'delete' ||
        text === 'delete_outline' ||
        text === 'delete_forever' ||
        label.includes('delete') ||
        label.includes('supprim')
      ) {
        return btn;
      }
    }

    return null;
  }

  /**
   * Extrait le titre d'une Note ouverte.
   *
   * @param {Element} container
   * @returns {string}
   */
  function extractNoteTitle(container) {
    const inputEl = container.querySelector(
      'input.note-header__editable-title, input[formcontrolname="name"], input.title-input, input[aria-label*="titre" i], input[aria-label*="title" i]'
    );
    if (inputEl && typeof inputEl.value === 'string') {
      const val = inputEl.value.trim();
      if (!isNoiseTitleText(val)) return val;
    }

    const headingEl = container.querySelector('h1, h2, h3, .title-label-inner');
    if (headingEl) {
      const text = (headingEl.textContent || '').trim();
      if (!isNoiseTitleText(text)) return text;
    }

    return '';
  }

  /**
   * Extrait le titre complet d'un Rapport ouvert.
   * Privilégie le titre complet rendu dans le corps du document (non tronqué par l'en-tête mobile).
   *
   * @param {Element} container
   * @param {Element} contentEl
   * @returns {string}
   */
  function extractReportTitle(container, contentEl) {
    if (contentEl) {
      const docHeading = contentEl.querySelector('h1, .paragraph.heading1');
      if (docHeading) {
        const docTitle = (docHeading.textContent || '').trim();
        if (!isNoiseTitleText(docTitle)) return docTitle;
      }
    }

    const inputEl = container.querySelector('input.artifact-title, input[aria-label*="titre" i], input.title-input');
    if (inputEl && typeof inputEl.value === 'string') {
      const val = inputEl.value.trim();
      if (!isNoiseTitleText(val)) return val;
    }

    const headerTitle = container.querySelector('.artifact-title, .report-title, .title-label-inner, h1, h2');
    if (headerTitle) {
      const text = (headerTitle.textContent || '').trim();
      if (!isNoiseTitleText(text)) return text;
    }

    return '';
  }

  /**
   * Vérifie si un conteneur d'artéfact correspond à un type hors périmètre
   * (audio, vidéo, quiz, flashcards, carte mentale, diaporama, infographie, tableau de données).
   *
   * @param {Element} viewer
   * @returns {boolean}
   */
  function isExcludedArtifactViewer(viewer) {
    if (!viewer) return true;
    const excludedSelector = [
      'audio',
      'video',
      '.play-pause-button',
      'audio-player',
      'video-player',
      '[class*="mind-map"]',
      '[class*="mindmap"]',
      '[class*="flashcard"]',
      '[class*="quiz-"]',
      '[class*="slide-deck"]',
      '[class*="infographic"]',
      '[class*="data-table"]',
      'table-viewer',
      'iframe[src*="quiz"]',
      'iframe[src*="flashcard"]'
    ].join(', ');

    return !!viewer.querySelector(excludedSelector);
  }

  /**
   * Détecte le document exportable actuellement ouvert (Note ou Rapport du Studio).
   *
   * @returns {{ el: Element, contentEl: Element, type: 'note'|'report', title: string }|null}
   */
  function findExportableDocument() {
    // 1. Cas Note ouverte (manuelle éditable ou réponse chat enregistrée en lecture seule)
    let noteContainer = null;
    const explicitNote = document.querySelector('note-editor, .note-editor, form.note-form, .note-title-container');
    if (explicitNote && !explicitNote.closest('artifact-viewer, report-viewer, [class*="artifact-view"]')) {
      noteContainer = explicitNote.closest('note-editor, form.note-form') || explicitNote;
    } else {
      const deleteBtn = document.querySelector('button.note-editor-delete-button');
      if (deleteBtn && !deleteBtn.closest('artifact-viewer, report-viewer, [class*="artifact-view"]')) {
        noteContainer =
          deleteBtn.closest('note-editor, form.note-form, div.note-title-container') || deleteBtn.parentElement;
      }
    }

    if (noteContainer && isElementVisible(noteContainer)) {
      const noteContentEl =
        noteContainer.querySelector(
          '.note-editor-content, [contenteditable="true"], .ProseMirror, labs-tailwind-doc-viewer, .note-editor--readonly, .note-content, .content'
        ) || noteContainer;

      if (noteContentEl && (noteContentEl.textContent || '').trim().length > 0) {
        return {
          el: noteContainer,
          contentEl: noteContentEl,
          type: 'note',
          title: extractNoteTitle(noteContainer)
        };
      }
    }

    // 2. Cas Rapport ouvert (tous types : guide d'étude, briefing, rapport personnalisé, .md...)
    const viewers = document.querySelectorAll('report-viewer, artifact-viewer, [class*="artifact-view"]');
    for (const viewer of viewers) {
      if (!isElementVisible(viewer)) continue;
      if (isExcludedArtifactViewer(viewer)) continue;

      const reportContentEl = viewer.querySelector(
        'labs-tailwind-doc-viewer, .report-content, element-list-renderer, .markdown-content, .artifact-content'
      );

      if (reportContentEl && (reportContentEl.textContent || '').trim().length > 0) {
        return {
          el: viewer,
          contentEl: reportContentEl,
          type: 'report',
          title: extractReportTitle(viewer, reportContentEl)
        };
      }
    }

    return null;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // Ancrage résilient du bouton Export PDF
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Identifie le premier bouton natif de la barre d'actions de droite d'un Rapport
   * (en excluant strictement le bouton retour/fermeture de gauche et les boutons du corps).
   *
   * @param {Element} viewer
   * @param {Element} contentEl
   * @returns {Element|null}
   */
  function findReportActionAnchor(viewer, contentEl) {
    const candidates = Array.from(viewer.querySelectorAll('button'));
    const actionIconNames = new Set([
      'share',
      'ios_share',
      'content_copy',
      'open_in_new',
      'docs',
      'article',
      'expand_content',
      'fullscreen',
      'more_vert',
      'more_horiz'
    ]);
    const excludedLabels = ['arrow_back', 'close', 'retour', 'back', 'fermer', 'thumb'];

    for (const btn of candidates) {
      if (btn.classList.contains('mm-viewer-action-btn')) continue;
      if (contentEl && contentEl.contains(btn)) continue;
      if (btn.closest('.feedback-container, .actions-container, labs-tailwind-doc-viewer')) continue;

      const iconEl = btn.querySelector('mat-icon');
      const iconText = (iconEl ? iconEl.textContent : '').trim().toLowerCase();
      const labelText = (
        btn.getAttribute('aria-label') ||
        btn.getAttribute('mattooltip') ||
        btn.getAttribute('title') ||
        ''
      ).toLowerCase();

      const isExcluded = excludedLabels.some((ex) => iconText.includes(ex) || labelText.includes(ex));
      if (isExcluded) continue;

      const matchesActionIcon = actionIconNames.has(iconText);
      const matchesActionLabel =
        labelText.includes('partag') ||
        labelText.includes('share') ||
        labelText.includes('copi') ||
        labelText.includes('copy') ||
        labelText.includes('export') ||
        labelText.includes('docs') ||
        labelText.includes('plus') ||
        labelText.includes('more') ||
        labelText.includes('agrand') ||
        labelText.includes('expand');

      if (matchesActionIcon || matchesActionLabel) {
        return btn;
      }
    }

    return null;
  }

  /**
   * Vérifie la présence d'une Note ou d'un Rapport ouvert et injecte le bouton Export PDF.
   */
  function checkAndInjectStudioPdf() {
    if (typeof window.MM.isFeatureEnabled === 'function' && !window.MM.isFeatureEnabled('studioPdf')) {
      document.querySelectorAll('.mm-studio-pdf-btn').forEach((el) => el.remove());
      return;
    }

    const docInfo = findExportableDocument();
    if (!docInfo) return;

    const { el: container, contentEl, type } = docInfo;

    const existingBtn = container.querySelector('.mm-studio-pdf-btn');
    if (existingBtn && document.body.contains(existingBtn)) {
      return;
    }

    const iconEl =
      window.MM.icons && typeof window.MM.icons.createIcon === 'function'
        ? window.MM.icons.createIcon('picture_as_pdf', { size: 20 })
        : createElement('span', { textContent: 'PDF' });

    const btnLabel = t('studioPdfButton');
    const btnTooltip = t('studioPdfTooltip');

    const pdfBtn = createElement(
      'button',
      {
        className: 'mm-studio-pdf-btn mm-viewer-action-btn',
        type: 'button',
        'aria-label': btnLabel !== 'studioPdfButton' ? btnLabel : 'Imprimer / Exporter en PDF',
        title:
          btnTooltip !== 'studioPdfTooltip'
            ? btnTooltip
            : 'Ouvrir un aperçu propre (LaTeX préservé) pour enregistrer en PDF ou imprimer',
        onClick: function (e) {
          e.stopPropagation();
          triggerStudioPdfExport();
        }
      },
      [iconEl]
    );

    if (type === 'note') {
      const copyBtn = container.querySelector('.mm-note-copy-btn');
      const deleteBtn = findNoteDeleteButton(container);
      const refBtn = deleteBtn || copyBtn;

      if (copyBtn && copyBtn.parentNode) {
        copyBtn.parentNode.insertBefore(pdfBtn, copyBtn);
        window.MM.icons?.syncActionButtonMetrics?.(pdfBtn, refBtn);
        console.log('[MM] StudioPdf : Bouton PDF injecté à gauche de Copier sans sources (Note)');
      } else if (deleteBtn && deleteBtn.parentNode) {
        deleteBtn.parentNode.insertBefore(pdfBtn, deleteBtn);
        window.MM.icons?.syncActionButtonMetrics?.(pdfBtn, deleteBtn);
        console.log('[MM] StudioPdf : Bouton PDF injecté à gauche de la corbeille (Note)');
      } else {
        const titleHeader = container.querySelector('.note-title-container, .note-header, [class*="header"]');
        if (titleHeader) {
          titleHeader.appendChild(pdfBtn);
          console.log('[MM] StudioPdf : Bouton PDF injecté dans l\'en-tête (Note fallback)');
        }
      }
    } else if (type === 'report') {
      const actionAnchor = findReportActionAnchor(container, contentEl);
      if (actionAnchor && actionAnchor.parentNode) {
        actionAnchor.parentNode.insertBefore(pdfBtn, actionAnchor);
        window.MM.icons?.syncActionButtonMetrics?.(pdfBtn, actionAnchor);
        console.log('[MM] StudioPdf : Bouton PDF injecté dans la barre d\'actions (Rapport)');
      } else {
        const header = container.querySelector('.artifact-header, .report-header, .header, [class*="header"]');
        if (header) {
          header.appendChild(pdfBtn);
          console.log('[MM] StudioPdf : Bouton PDF injecté dans le header d\'artéfact (Rapport fallback)');
        }
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // Nettoyage DOM LaTeX-safe & Préparation du clone imprimable
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Normalise une chaîne pour comparer deux titres sans tenir compte de la casse ni de la ponctuation.
   *
   * @param {string} text
   * @returns {string}
   */
  function normalizeTitleCompare(text) {
    return (text || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, '')
      .trim();
  }

  /**
   * Vérifie si un élément <sup> correspond à une puce de citation Google
   * (et non à un exposant mathématique/scientifique légitime comme m² ou 10³).
   *
   * @param {Element} supEl
   * @returns {boolean}
   */
  function isCitationSupElement(supEl) {
    if (!supEl) return false;
    if (supEl.closest('.katex, .katex-html, .katex-mathml, math')) return false;
    if (supEl.querySelector('button, a, [class*="citation"], [data-source-id]')) return true;
    const cls = (supEl.className || '').toString().toLowerCase();
    if (cls.includes('citation') || cls.includes('source')) return true;
    const txt = (supEl.textContent || '').trim();
    return /^\[\d+(?:\s*,\s*\d+)*\]$/.test(txt);
  }

  /**
   * Construit un clone DOM autonome et épuré du contenu à exporter en PDF.
   * Préserve intégralement les formules KaTeX/MathML, tableaux et blocs de code.
   *
   * @param {Element} contentEl
   * @param {string}  title
   * @param {boolean} keepCitations
   * @returns {DocumentFragment}
   */
  function buildCleanPrintClone(contentEl, title, keepCitations) {
    const clone = contentEl.cloneNode(true);

    // 1. Retirer contenteditable sur le clone et ses descendants
    if (clone.hasAttribute && clone.hasAttribute('contenteditable')) {
      clone.removeAttribute('contenteditable');
    }
    clone.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'));

    // 2. Retirer les contrôles et bandeaux parasites de l'interface NotebookLM et Magic Manager
    const uiNoiseSelectors = [
      '.feedback-container',
      '.actions-container',
      '.note-editor-toolbar',
      '.toolbar',
      '[class*="toolbar"]',
      'mat-toolbar',
      '.editor-actions',
      '.note-form-header',
      '.format-bar',
      '.format-bar-container',
      '.note-editor-header',
      '.code-header',
      '.code-block-header',
      '.code-actions',
      '.copy-code-button',
      '.code-copy-button',
      '.mm-code-header',
      'button.copy-button',
      'button.mm-code-copy-btn',
      '.mm-viewer-action-btn',
      '.mm-note-copy-btn',
      '.mm-studio-pdf-btn',
      '.mm-floating-quote-pill',
      '.readonly-banner',
      '[class*="readonly-banner"]',
      'button[aria-label*="Thumb" i]',
      'button[aria-label*="Bon rapport" i]',
      'button[aria-label*="Mauvais rapport" i]',
      'button[aria-label*="Good report" i]',
      'button[aria-label*="Bad report" i]',
      'button[aria-label*="Bon contenu" i]',
      'button[aria-label*="Mauvais contenu" i]',
      'button[aria-label*="Good response" i]',
      'button[aria-label*="Bad response" i]',
      'button[aria-label*="Copier" i]',
      'button[aria-label*="Copy" i]',
      'button[aria-label*="Partager" i]',
      'button[aria-label*="Share" i]',
      'button[aria-label*="Convertir en source" i]',
      'button[aria-label*="Modifier votre note" i]',
      'button[aria-label*="Edit note" i]',
      'lt-mirror',
      'lt-highlighter',
      'grammarly-extension',
      'grammarly-desktop-integration',
      '[class*="lt-badge"]'
    ];

    uiNoiseSelectors.forEach((sel) => {
      clone.querySelectorAll(sel).forEach((el) => {
        if (!el.closest('.katex, .katex-html, .katex-mathml, math')) {
          el.remove();
        }
      });
    });

    // 3. Retirer par inspection textuelle les boutons parasites résiduels (ex: "Afficher 21 sources", "Bon rapport")
    const noiseButtonRegex =
      /^(?:(?:Afficher|Masquer|Show|Hide|View)\s+\d+\s+sources?|Bon rapport|Mauvais rapport|Good report|Bad report|Modifier votre note|Edit note|Copier|Copy)$/i;

    clone.querySelectorAll('button').forEach((btn) => {
      if (btn.closest('.katex, .katex-html, .katex-mathml, math')) return;
      const btnText = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      if (noiseButtonRegex.test(btnText)) {
        const parent = btn.parentElement;
        btn.remove();
        if (parent && parent !== clone && (parent.textContent || '').trim() === '' && parent.children.length === 0) {
          parent.remove();
        }
      }
    });

    // 4. Nettoyer les en-têtes/icônes de blocs de code sans toucher au code lui-même
    clone
      .querySelectorAll('pre, .mm-code-block, labs-tailwind-code-block')
      .forEach((container) => {
        container.querySelectorAll('button, mat-icon, .mm-code-header, .code-header').forEach((h) => h.remove());
      });

    // 5. Gestion des citations [1], [2] selon le choix utilisateur (sans jamais toucher au LaTeX ni au code)
    if (!keepCitations) {
      const citationSelectors = [
        'button.citation-marker',
        '.citation-marker',
        '.xap-inline-dialog',
        '.inaccessible',
        '.inaccessible-icon',
        'a[class*="citation"]',
        '[data-source-id]',
        '.source-chip',
        '.citation-chip',
        'button[aria-label*="citation" i]',
        'button[dialoglabel*="citation" i]'
      ];

      citationSelectors.forEach((sel) => {
        clone.querySelectorAll(sel).forEach((el) => {
          if (el.closest('.katex, .katex-html, .katex-mathml, math')) return;
          const parentSpan = el.closest('span.ng-star-inserted');
          if (parentSpan && parentSpan.children.length <= 1 && (parentSpan.textContent || '').trim() === (el.textContent || '').trim()) {
            parentSpan.remove();
          } else {
            el.remove();
          }
        });
      });

      clone.querySelectorAll('sup').forEach((supEl) => {
        if (isCitationSupElement(supEl)) {
          supEl.remove();
        }
      });

      // Nettoyer les marqueurs textuels [1], [1, 2] uniquement hors maths et blocs de code
      const textWalker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let currentNode = textWalker.nextNode();
      while (currentNode) {
        textNodes.push(currentNode);
        currentNode = textWalker.nextNode();
      }
      textNodes.forEach((tn) => {
        const parentEl = tn.parentElement;
        if (parentEl && parentEl.closest('.katex, .katex-html, .katex-mathml, math, pre, code')) {
          return;
        }
        if (tn.nodeValue && /\[\d+(?:\s*,\s*\d+)*\]/.test(tn.nodeValue)) {
          tn.nodeValue = tn.nodeValue.replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, '');
        }
      });
    }

    // 5 bis. Nettoyer les commandes LaTeX simples laissées en brut dans les notes éditables
    normalizeOrphanLatexCommands(clone);

    // 6. Normaliser les paragraphes Angular Tailwind en balises sémantiques HTML5 (sans innerHTML)
    const paragraphEls = Array.from(clone.querySelectorAll('.paragraph'));
    paragraphEls.forEach((el) => {
      if (el.closest('.katex, math')) return;
      const cls = (el.className || '').toString();
      let targetTag = null;

      if (cls.includes('heading1')) targetTag = 'h1';
      else if (cls.includes('heading2')) targetTag = 'h2';
      else if (cls.includes('heading3')) targetTag = 'h3';
      else if (cls.includes('heading4')) targetTag = 'h4';
      else if (cls.includes('blockquote')) targetTag = 'blockquote';

      if (targetTag && el.tagName.toLowerCase() !== targetTag) {
        const newEl = document.createElement(targetTag);
        if (el.className) newEl.className = el.className;
        while (el.firstChild) {
          newEl.appendChild(el.firstChild);
        }
        if (el.parentNode) {
          el.parentNode.replaceChild(newEl, el);
        }
      }
    });

    // 7. Assembler le fragment final avec anti-duplication de titre
    const fragment = document.createDocumentFragment();
    const cleanTitle = (title || '').trim();

    if (cleanTitle) {
      const normalizedTitle = normalizeTitleCompare(cleanTitle);
      const headElements = Array.from(clone.children).slice(0, 3);
      let hasMatchingHeading = false;

      for (const child of headElements) {
        const headingCandidate =
          child.matches && child.matches('h1, h2, h3')
            ? child
            : child.querySelector?.('h1, h2, h3, p > strong:first-child');
        if (headingCandidate) {
          const candidateNorm = normalizeTitleCompare(headingCandidate.textContent || '');
          const candidatePrefixMatch =
            normalizedTitle.length >= 12 &&
            candidateNorm.length >= 12 &&
            (candidateNorm.startsWith(normalizedTitle.slice(0, 16)) ||
              normalizedTitle.startsWith(candidateNorm.slice(0, 16)));
          if (candidateNorm && (candidateNorm === normalizedTitle || candidatePrefixMatch)) {
            hasMatchingHeading = true;
            break;
          }
        }
      }

      if (!hasMatchingHeading) {
        fragment.appendChild(
          createElement('h1', {
            className: 'mm-print-doc-title',
            textContent: cleanTitle
          })
        );
      }
    }

    fragment.appendChild(clone);
    return fragment;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // Orchestration du cycle d'impression / export PDF natif
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Table des commandes LaTeX orphelines convertibles proprement en Unicode
   * (triées de la plus longue à la plus courte pour éviter les remplacements partiels).
   */
  const ORPHAN_LATEX_REPLACEMENTS = [
    ['\\Leftrightarrow', '⇔'],
    ['\\leftrightarrow', '↔'],
    ['\\Rightarrow', '⇒'],
    ['\\rightarrow', '→'],
    ['\\leftarrow', '←'],
    ['\\approx', '≈'],
    ['\\cdots', '…'],
    ['\\ldots', '…'],
    ['\\Delta', 'Δ'],
    ['\\Omega', 'Ω'],
    ['\\alpha', 'α'],
    ['\\delta', 'δ'],
    ['\\gamma', 'γ'],
    ['\\infty', '∞'],
    ['\\lambda', 'λ'],
    ['\\omega', 'ω'],
    ['\\sigma', 'σ'],
    ['\\theta', 'θ'],
    ['\\times', '×'],
    ['\\beta', 'β'],
    ['\\cdot', '·'],
    ['\\circ', '°'],
    ['\\dots', '…'],
    ['\\quad', '  '],
    ['\\div', '÷'],
    ['\\geq', '≥'],
    ['\\leq', '≤'],
    ['\\neq', '≠'],
    ['\\ge', '≥'],
    ['\\le', '≤'],
    ['\\mu', 'μ'],
    ['\\ne', '≠'],
    ['\\pi', 'π'],
    ['\\pm', '±'],
    ['\\to', '→']
  ];

  const ORPHAN_LATEX_REGEX = new RegExp(
    '(' +
      ORPHAN_LATEX_REPLACEMENTS.map(([cmd]) => cmd.replace(/\\/g, '\\\\')).join('|') +
      ')(?![a-zA-Z])',
    'g'
  );
  const ORPHAN_LATEX_MAP = Object.fromEntries(ORPHAN_LATEX_REPLACEMENTS);

  /**
   * Convertit les commandes LaTeX simples laissées en brut par l'éditeur de notes
   * (ex: \rightarrow, \times) en symboles Unicode lisibles, sans toucher au KaTeX ni au code.
   *
   * @param {Element} rootEl
   */
  function normalizeOrphanLatexCommands(rootEl) {
    if (!rootEl) return;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let current = walker.nextNode();
    while (current) {
      textNodes.push(current);
      current = walker.nextNode();
    }

    textNodes.forEach((tn) => {
      const parentEl = tn.parentElement;
      if (parentEl && parentEl.closest('.katex, .katex-html, .katex-mathml, math, pre, code')) {
        return;
      }
      let val = tn.nodeValue;
      if (!val || !val.includes('\\')) return;

      // Retirer les délimiteurs $...$ orphelins uniquement s'ils contiennent une commande LaTeX
      val = val.replace(/\$([^$]*\\[a-zA-Z]+[^$]*)\$/g, '$1');
      val = val.replace(ORPHAN_LATEX_REGEX, (match) => ORPHAN_LATEX_MAP[match] || match);
      tn.nodeValue = val;
    });
  }

  /**
   * Génère la feuille CSS d'impression isolée injectée dynamiquement dans document.head
   * afin de dominer la cascade CSS d'Angular Material sous Firefox Desktop et Android.
   *
   * @returns {string}
   */
  function buildDynamicPrintCss() {
    return [
      '@media print {',
      '  @page { size: A4; margin: 14mm 15mm; }',
      '  html.mm-print-active, body.mm-print-active {',
      '    display: block !important; width: auto !important; height: auto !important;',
      '    min-height: 0 !important; max-height: none !important; overflow: visible !important;',
      '    position: static !important; margin: 0 !important; padding: 0 !important;',
      '    background: #ffffff !important; color: #1f1f1f !important;',
      '  }',
      '  body.mm-print-active > :not(#mm-print-root) { display: none !important; }',
      '  #mm-print-root {',
      '    display: block !important; position: static !important; width: 100% !important;',
      '    height: auto !important; max-height: none !important; overflow: visible !important;',
      '    background: #ffffff !important; color: #1f1f1f !important;',
      "    font-family: 'Google Sans', 'Roboto', system-ui, -apple-system, sans-serif !important;",
      '    font-size: 10.5pt !important; line-height: 1.55 !important;',
      '    print-color-adjust: exact; -webkit-print-color-adjust: exact;',
      '  }',
      '  #mm-print-root labs-tailwind-doc-viewer, #mm-print-root .note-editor-content,',
      '  #mm-print-root .note-editor--readonly, #mm-print-root .ProseMirror,',
      '  #mm-print-root .report-content, #mm-print-root .markdown-content,',
      '  #mm-print-root .artifact-content, #mm-print-root element-list-renderer {',
      '    display: block !important; width: 100% !important; height: auto !important;',
      '    max-height: none !important; overflow: visible !important; position: static !important;',
      '    background: transparent !important; color: #1f1f1f !important;',
      '  }',
      '  #mm-print-root .mm-print-doc-title {',
      '    font-size: 18pt !important; font-weight: 700 !important; line-height: 1.25 !important;',
      '    color: #111111 !important; margin: 0 0 12pt 0 !important; padding-bottom: 6pt !important;',
      '    border-bottom: 1pt solid #dadce0 !important; break-after: avoid; page-break-after: avoid;',
      '  }',
      '  #mm-print-root h1, #mm-print-root h2, #mm-print-root h3, #mm-print-root h4,',
      '  #mm-print-root .paragraph.heading1, #mm-print-root .paragraph.heading2,',
      '  #mm-print-root .paragraph.heading3, #mm-print-root .paragraph.heading4 {',
      '    color: #111111 !important; break-after: avoid; page-break-after: avoid;',
      '    margin-top: 12pt !important; margin-bottom: 5pt !important;',
      '  }',
      '  #mm-print-root p, #mm-print-root li, #mm-print-root .paragraph {',
      '    color: #1f1f1f !important; orphans: 3; widows: 3;',
      '  }',
      '  #mm-print-root table { width: 100% !important; border-collapse: collapse !important; margin: 0.8em 0 !important; font-size: 9.5pt !important; }',
      '  #mm-print-root thead { display: table-header-group; }',
      '  #mm-print-root tr { break-inside: avoid; page-break-inside: avoid; }',
      '  #mm-print-root th, #mm-print-root td { border: 1px solid #d0d7de !important; padding: 6px 8px !important; text-align: left; vertical-align: top; color: #1f1f1f !important; background: transparent !important; }',
      '  #mm-print-root th { background: #f3f4f6 !important; font-weight: 600 !important; }',
      '  #mm-print-root pre, #mm-print-root .mm-code-block { white-space: pre-wrap !important; word-break: break-word !important; background: #f6f8fa !important; border: 1px solid #d0d7de !important; border-radius: 6px !important; padding: 8px 10px !important; font-size: 9pt !important; color: #1f1f1f !important; break-inside: avoid; page-break-inside: avoid; }',
      '  #mm-print-root blockquote { border-left: 3px solid #5f6368 !important; padding-left: 12px !important; margin: 0.6em 0 !important; color: #3c4043 !important; font-style: italic; }',
      '  #mm-print-root img { max-width: 100% !important; height: auto !important; break-inside: avoid; page-break-inside: avoid; }',
      '  #mm-print-root .katex .katex-mathml { display: none !important; }',
      '  #mm-print-root .katex, #mm-print-root .katex * { color: #1f1f1f !important; }',
      '  #mm-print-root .katex-display { display: block !important; text-align: center !important; margin: 0.75em 0 !important; break-inside: avoid; page-break-inside: avoid; }',
      '  #mm-print-root .katex .mfrac .frac-line, #mm-print-root .katex .overline .overline-line, #mm-print-root .katex .underline .underline-line, #mm-print-root .katex .hline { min-height: 1px !important; border-color: currentColor !important; }',
      '}'
    ].join('\n');
  }

  /**
   * Nettoie un titre pour produire un nom de fichier PDF valide suggéré via document.title.
   *
   * @param {string} title
   * @returns {string}
   */
  function cleanFilenameTitle(title) {
    return (title || '')
      .replace(/[/\\?%*:|"<>]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }

  /**
   * Monte le conteneur isolé #mm-print-root et la feuille #mm-print-style puis lance window.print()
   * avec nettoyage garanti sur Firefox Desktop et Firefox Android.
   *
   * @param {Element} contentEl
   * @param {string}  title
   * @param {boolean} keepCitations
   */
  function printDocumentCleanly(contentEl, title, keepCitations) {
    if (typeof activePrintCleanup === 'function') {
      activePrintCleanup();
    }

    const prevStyle = document.getElementById('mm-print-style');
    if (prevStyle) prevStyle.remove();

    const styleEl = document.createElement('style');
    styleEl.id = 'mm-print-style';
    styleEl.textContent = buildDynamicPrintCss();
    (document.head || document.documentElement).appendChild(styleEl);

    const printRoot = createElement('div', {
      id: 'mm-print-root',
      className: 'mm-print-document',
      'aria-hidden': 'true'
    });
    printRoot.appendChild(buildCleanPrintClone(contentEl, title, keepCitations));
    document.body.appendChild(printRoot);

    const originalTitle = document.title;
    const suggestedFilename = cleanFilenameTitle(title);
    if (suggestedFilename) {
      document.title = suggestedFilename;
    }

    document.documentElement.classList.add('mm-print-active');
    document.body.classList.add('mm-print-active');

    const isAndroid = /Android/i.test(navigator.userAgent || '');
    let isCleaned = false;
    let sawHidden = false;
    let fallbackTimerId = null;
    let afterPrintTimerId = null;
    let visibilityTimerId = null;

    function cleanup() {
      if (isCleaned) return;
      isCleaned = true;

      if (fallbackTimerId) {
        clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }
      if (afterPrintTimerId) {
        clearTimeout(afterPrintTimerId);
        afterPrintTimerId = null;
      }
      if (visibilityTimerId) {
        clearTimeout(visibilityTimerId);
        visibilityTimerId = null;
      }

      window.removeEventListener('afterprint', onAfterPrint);
      document.removeEventListener('visibilitychange', onVisibilityHandler);

      document.documentElement.classList.remove('mm-print-active');
      document.body.classList.remove('mm-print-active');

      if (printRoot.parentNode) {
        printRoot.remove();
      }
      if (styleEl.parentNode) {
        styleEl.remove();
      }
      document.title = originalTitle;

      if (activePrintCleanup === cleanup) {
        activePrintCleanup = null;
      }
    }

    function onAfterPrint() {
      // Tampon court pour éviter une course avec la fermeture de l'aperçu tab-modal Firefox
      if (afterPrintTimerId) clearTimeout(afterPrintTimerId);
      afterPrintTimerId = setTimeout(cleanup, 150);
    }

    function onVisibilityHandler() {
      if (document.hidden) {
        sawHidden = true;
      } else if (sawHidden && document.visibilityState === 'visible') {
        if (visibilityTimerId) clearTimeout(visibilityTimerId);
        visibilityTimerId = setTimeout(cleanup, 200);
      }
    }

    activePrintCleanup = cleanup;

    window.addEventListener('afterprint', onAfterPrint, { once: true });
    if (isAndroid) {
      document.addEventListener('visibilitychange', onVisibilityHandler);
    }
    fallbackTimerId = setTimeout(cleanup, 300000);

    // Double requestAnimationFrame pour garantir l'application du DOM et des styles avant capture
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          window.print();
        } catch (err) {
          console.error('[MM] StudioPdf : Échec de window.print() :', err);
          cleanup();
        }
      });
    });
  }

  /**
   * Lance le flux complet d'export PDF au clic sur le bouton dédié.
   */
  async function triggerStudioPdfExport() {
    let defaultKeepCitations = false;
    try {
      const stored = await browser.storage.local.get(PREF_KEEP_CITATIONS);
      defaultKeepCitations = stored[PREF_KEEP_CITATIONS] === true;
    } catch (e) {
      console.warn('[MM] StudioPdf : Impossible de lire la préférence de citations :', e);
    }

    if (typeof window.MM.showStudioPdfDialog !== 'function') {
      console.error('[MM] StudioPdf : showStudioPdfDialog indisponible.');
      return;
    }

    window.MM.showStudioPdfDialog(defaultKeepCitations, async ({ keepCitations }) => {
      try {
        await browser.storage.local.set({ [PREF_KEEP_CITATIONS]: !!keepCitations });
      } catch (e) {
        console.warn('[MM] StudioPdf : Impossible de sauvegarder la préférence de citations :', e);
      }

      const freshDoc = findExportableDocument();
      if (!freshDoc || !freshDoc.contentEl || (freshDoc.contentEl.textContent || '').trim().length === 0) {
        if (typeof window.MM.showAlertDialog === 'function') {
          window.MM.showAlertDialog('studioPdfDialogTitle', 'studioPdfEmptyError');
        }
        return;
      }

      console.log(`[MM] StudioPdf : Export PDF (${freshDoc.type}, keepCitations=${keepCitations})`);
      printDocumentCleanly(freshDoc.contentEl, freshDoc.title, keepCitations);
    });
  }

  // ═══════════════════════════════════════════════════════════════════════
  // Cycle de vie du module
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Initialise le module Studio PDF.
   */
  function initStudioPdf() {
    checkAndInjectStudioPdf();
    console.log('[MM] Module studioPdf initialisé');
  }

  /**
   * Nettoie tous les éléments injectés par le module Studio PDF.
   */
  function cleanupStudioPdf() {
    if (typeof activePrintCleanup === 'function') {
      activePrintCleanup();
    }
    document.querySelectorAll('.mm-studio-pdf-btn').forEach((btn) => btn.remove());
    console.log('[MM] Module studioPdf nettoyé');
  }

  window.MM.initStudioPdf = initStudioPdf;
  window.MM.cleanupStudioPdf = cleanupStudioPdf;
  window.MM.checkAndInjectStudioPdf = checkAndInjectStudioPdf;
})();
