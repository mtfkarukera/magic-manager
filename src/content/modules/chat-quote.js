// chat-quote.js — Module de citation synthétique de réponses dans le chat (Quote-to-Prompt)
// Auteur : MTF Karukera | Licence : MPL-2.0
// Dépendance : window.MM (utils.js chargé avant)

'use strict';

(function () {
  const { t, createElement } = window.MM;

  // ═══════════════════════════════════════════════════════════════════════
  // Constantes de calibration & sélecteurs
  // ═══════════════════════════════════════════════════════════════════════

  /** Décalage vertical standard au-dessus de la sélection sur Desktop (px) */
  const DESKTOP_VERTICAL_OFFSET = 8;

  /** Dégagement vertical sous la sélection sur tactile pour éviter les poignées (px) */
  const TOUCH_HANDLE_OFFSET = 36;

  /** Marge minimale par rapport aux bords du visualViewport (px) */
  const VIEWPORT_MARGIN = 10;

  /** Dégagement au-dessus de la boîte de saisie du chat (px) */
  const PROMPT_CLEARANCE = 8;

  /** Délais de debounce pour l'évaluation de la sélection et du défilement (ms) */
  const SELECTION_DEBOUNCE_DESKTOP = 60;
  const SELECTION_DEBOUNCE_TOUCH = 160;
  const SCROLL_DEBOUNCE_DELAY = 90;
  const PILL_INTERACTION_RESET_MS = 400;

  /** Éléments d'UI hors-chat dont le relâchement ne doit pas réafficher la pilule */
  const IGNORED_CLICK_ANCESTOR_SELECTOR =
    'button, a, [role="tab"], [role="menuitem"], mat-tab-header, header, .cdk-overlay-pane, section.source-panel, studio-panel, .left-sidebar, .mm-floating-quote-pill, .mm-settings-btn, .mm-settings-popover';

  /** Menus ou modales actifs devant masquer la pilule flottante */
  const OPEN_OVERLAY_SELECTOR =
    '.mat-mdc-menu-panel, [role="menu"], mat-dialog-container, [role="dialog"], dialog[open], .mm-settings-popover';

  // ═══════════════════════════════════════════════════════════════════════
  // État interne
  // ═══════════════════════════════════════════════════════════════════════

  /** Référence au bouton flottant "Citer" injecté dans le DOM */
  let quotePill = null;

  /** Indique si les écouteurs d'événements sont actifs */
  let isListening = false;

  /** Timer pour regrouper et temporiser les vérifications de sélection */
  let selectionCheckTimeout = null;

  /** Copie mémoire du texte sélectionné validé (sécurise le tap tactile avant click) */
  let cachedSelectedText = '';

  /** Indique si la dernière interaction pointeur était tactile */
  let lastInteractionWasTouch = false;

  /** Verrou court anti-race-condition pendant l'appui sur la pilule */
  let isInteractingWithPill = false;

  /** Timer de réinitialisation du verrou d'interaction pilule */
  let pillInteractionTimer = null;

  // ═══════════════════════════════════════════════════════════════════════
  // 1. Algorithme de Synthèse (Seuil 80 car. & Troncature Tête + Queue)
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Tronque et synthétise une sélection textuelle à 80 caractères maximum.
   * Si le texte dépasse 80 caractères, applique la troncature "Tête + Queue"
   * calée sur les limites de mots entiers.
   *
   * @param {string} rawText - Texte brut sélectionné par l'utilisateur.
   * @returns {string} Texte synthétisé prêt pour la citation.
   */
  function synthesizeQuote(rawText) {
    if (!rawText) return '';

    // Normaliser les espaces et sauts de ligne multiples
    const clean = rawText.replace(/\s+/g, ' ').trim();
    if (clean.length <= 80) {
      return clean;
    }

    // Cible : ~35 caractères au début, ~30 à la fin
    const headTarget = 35;
    const tailTarget = 30;

    // Découpage tête sur frontière de mot
    let head = clean.substring(0, headTarget);
    const lastSpaceHead = head.lastIndexOf(' ');
    if (lastSpaceHead > 15) {
      head = head.substring(0, lastSpaceHead);
    }

    // Découpage queue sur frontière de mot
    let tail = clean.substring(clean.length - tailTarget);
    const firstSpaceTail = tail.indexOf(' ');
    if (firstSpaceTail !== -1 && firstSpaceTail < 15) {
      tail = tail.substring(firstSpaceTail + 1);
    }

    return `${head.trim()} [...] ${tail.trim()}`;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 2. Validation Sécurisée du Conteneur (Réponses IA exclusivement)
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Vérifie si un nœud DOM appartient bien à une bulle de réponse émise par l'IA.
   * Exclut formellement les questions utilisateur, le panneau des sources et le Studio.
   *
   * @param {Node} node - Nœud du Range de sélection.
   * @returns {boolean} true si le nœud se trouve dans une réponse de l'IA.
   */
  function isInsideAiMessage(node) {
    if (!node) return false;
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!el) return false;

    // 1. Exclure immédiatement les zones de formulaire, panneaux latéraux et nos composants
    if (el.closest('textarea, input, [contenteditable="true"], .chat-input, [class*="query-box"], section.source-panel, studio-panel, .left-sidebar, .mm-floating-quote-pill, .mm-search-bar')) {
      return false;
    }

    // 2. Trouver le conteneur de message ou tour de discussion le plus proche
    const turnEl = el.closest(
      'chat-message, conversation-turn, model-response, [class*="model-turn"], [class*="ai-turn"], [class*="chat-turn"], [class*="message-bubble"], [class*="chat-scroll-card"]'
    );
    if (!turnEl) return false;

    // 3. Exclure formellement les tours utilisateur
    if (turnEl.closest('[class*="user-turn"], [class*="human-turn"], [class*="user-message"]')) {
      return false;
    }
    const turnCls = turnEl.className || '';
    if (/user.?turn|human.?turn|user.?message/i.test(turnCls)) {
      return false;
    }

    // 4. Critère direct : balise ou classe indiquant un tour de modèle / IA
    if (/model|ai|assistant/i.test(turnEl.tagName) || /model|ai|assistant|response/i.test(turnCls)) {
      return true;
    }

    // 5. Critère heuristique fort : présence d'indicateurs de réponse IA (pouces, copier, note)
    const hasAiIndicators = turnEl.querySelector(
      'button[aria-label*="épingl" i], button[aria-label*="note" i], button[aria-label*="Note" i], button[aria-label*="copi" i], button[aria-label*="copy" i], button[aria-label*="thumb" i], button[aria-label*="pouce" i]'
    );
    return !!hasAiIndicators;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 3. Bouton Flottant Material Design 3 (Création & Positionnement)
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Crée l'icône SVG des guillemets Material Design (format_quote).
   * @returns {SVGElement}
   */
  function createQuoteIcon() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z');
    svg.appendChild(path);
    return svg;
  }

  /**
   * S'assure que l'élément DOM du bouton flottant existe dans le body.
   * @returns {HTMLElement} L'élément du bouton flottant.
   */
  function ensureFloatingPill() {
    if (quotePill && document.body.contains(quotePill)) return quotePill;

    const quoteLabel = t('chatQuoteTooltip') || 'Citer ce passage dans le chat';
    quotePill = createElement('button', {
      className: 'mm-floating-quote-pill',
      type: 'button',
      'aria-label': quoteLabel,
      title: quoteLabel
    });

    const icon = createQuoteIcon();
    const label = createElement('span', {
      className: 'mm-quote-pill-text',
      textContent: t('chatQuoteButton') || 'Citer'
    });

    quotePill.appendChild(icon);
    quotePill.appendChild(label);

    // Empêcher la perte de sélection au clic ou au tap sur la pilule
    function handlePillPress(e) {
      e.preventDefault();
      e.stopPropagation();
      isInteractingWithPill = true;
      if (pillInteractionTimer) {
        clearTimeout(pillInteractionTimer);
      }
      pillInteractionTimer = setTimeout(function () {
        isInteractingWithPill = false;
        pillInteractionTimer = null;
      }, PILL_INTERACTION_RESET_MS);
    }

    quotePill.addEventListener('pointerdown', handlePillPress);
    quotePill.addEventListener('mousedown', handlePillPress);
    quotePill.addEventListener('click', handleQuoteClick);

    document.body.appendChild(quotePill);
    return quotePill;
  }

  /**
   * Détecte si l'utilisateur interagit dans un environnement tactile.
   * @returns {boolean}
   */
  function isTouchEnvironment() {
    return (
      lastInteractionWasTouch ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
    );
  }

  /**
   * Vérifie si un menu ou une modale Angular/MM est actuellement visible à l'écran.
   * Exclut volontairement .cdk-overlay-pane générique pour ignorer tooltips et snackbars.
   * @returns {boolean}
   */
  function hasOpenOverlay() {
    const overlays = document.querySelectorAll(OPEN_OVERLAY_SELECTOR);
    for (const el of overlays) {
      if (el.offsetParent !== null) return true;
      const rect = el.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) return true;
    }
    return false;
  }

  /**
   * Calcule la limite verticale basse pour ne jamais recouvrir la zone de saisie du chat.
   * @param {number} vpTop - Haut du visualViewport.
   * @param {number} vpHeight - Hauteur du visualViewport.
   * @returns {number} Ordonnée maximale disponible.
   */
  function getChatPromptTop(vpTop, vpHeight) {
    const fallbackBottom = vpTop + vpHeight - VIEWPORT_MARGIN;
    const textarea = findChatTextarea();
    if (!textarea) return fallbackBottom;

    const container =
      textarea.closest('query-input, .query-box, [class*="query-box"], .chat-input, form') || textarea;
    const promptRect = container.getBoundingClientRect();
    if (promptRect && promptRect.height > 0 && promptRect.top > vpTop + 80) {
      return promptRect.top - PROMPT_CLEARANCE;
    }
    return fallbackBottom;
  }

  /**
   * Affiche et positionne la pilule flottante en coordonnées viewport (position: fixed).
   * - Desktop : centrée au-dessus de la sélection (bascule en dessous uniquement si trop haut).
   * - Tactile : toujours en bas à droite sous les poignées de sélection.
   *
   * @param {Range} range - Le range de sélection actif.
   */
  function showFloatingPill(range) {
    const rect = range.getBoundingClientRect();
    const vv = window.visualViewport;
    const vpLeft = vv ? vv.offsetLeft : 0;
    const vpTop = vv ? vv.offsetTop : 0;
    const vpWidth = vv ? vv.width : window.innerWidth;
    const vpHeight = vv ? vv.height : window.innerHeight;
    const safeBottomLimit = Math.min(vpTop + vpHeight - VIEWPORT_MARGIN, getChatPromptTop(vpTop, vpHeight));

    if (!rect || rect.width === 0 || rect.height === 0 || rect.bottom < vpTop || rect.top > safeBottomLimit + 40) {
      hideFloatingPill();
      return;
    }

    const pill = ensureFloatingPill();

    // Affichage initial pour mesurer les dimensions réelles de la pilule
    pill.style.display = 'inline-flex';
    pill.style.visibility = 'hidden';
    const pillRect = pill.getBoundingClientRect();
    const pillWidth = pillRect.width || 80;
    const pillHeight = pillRect.height || 32;

    const isTouch = isTouchEnvironment();
    let left;
    let top;
    let placedBelow;

    if (isTouch) {
      // Tactile : placement prévisible en bas à droite sous la poignée de sélection
      left = rect.right - pillWidth;
      top = rect.bottom + TOUCH_HANDLE_OFFSET;
      if (top + pillHeight > safeBottomLimit) {
        top = safeBottomLimit - pillHeight;
      }
      if (top < vpTop + VIEWPORT_MARGIN) {
        top = vpTop + VIEWPORT_MARGIN;
      }
      placedBelow = true;
    } else {
      // Desktop : centré au-dessus de la sélection (bascule en dessous si proche du haut)
      left = rect.left + (rect.width / 2) - (pillWidth / 2);
      top = rect.top - pillHeight - DESKTOP_VERTICAL_OFFSET;
      placedBelow = false;
      if (top < vpTop + VIEWPORT_MARGIN) {
        top = Math.min(rect.bottom + DESKTOP_VERTICAL_OFFSET, safeBottomLimit - pillHeight);
        placedBelow = true;
      }
    }

    // Clamping horizontal commun dans les limites visibles du visualViewport
    const minLeft = vpLeft + VIEWPORT_MARGIN;
    const maxLeft = Math.max(minLeft, vpLeft + vpWidth - pillWidth - VIEWPORT_MARGIN);
    left = Math.max(minLeft, Math.min(left, maxLeft));

    pill.classList.toggle('mm-quote-pill--below', placedBelow);
    pill.style.top = `${Math.round(top)}px`;
    pill.style.left = `${Math.round(left)}px`;
    pill.style.visibility = 'visible';
    pill.classList.add('mm-visible');
  }

  /**
   * Masque la pilule flottante et réinitialise le cache de sélection.
   */
  function hideFloatingPill() {
    if (quotePill) {
      quotePill.classList.remove('mm-visible');
      quotePill.classList.remove('mm-quote-pill--below');
      quotePill.style.display = 'none';
    }
    cachedSelectedText = '';
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 4. Injection dans le Textarea (Multi-Citations & Modèle Angular)
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Recherche le textarea de saisie de prompt actif dans la zone de chat.
   * @returns {HTMLTextAreaElement|null}
   */
  function findChatTextarea() {
    const selectors = [
      'textarea[aria-label*="Ask" i]',
      'textarea[placeholder*="Ask" i]',
      'textarea[placeholder*="question" i]',
      'textarea[placeholder*="Posez" i]',
      'textarea[aria-label*="Query" i]',
      'textarea[aria-label*="tapez" i]',
      'textarea[aria-label*="Start typing" i]',
      '.chat-input textarea',
      'form:has(textarea) textarea',
      'textarea'
    ];

    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null && !el.closest('section.source-panel, studio-panel, .left-sidebar')) {
        return el;
      }
    }
    return null;
  }

  /**
   * Insère une citation formatée dans le champ de saisie du chat.
   * Concatène proprement avec un double saut de ligne en cas de multi-citations.
   *
   * @param {string} synthQuote - Citation synthétique.
   */
  function insertQuoteIntoChatInput(synthQuote) {
    const textarea = findChatTextarea();
    if (!textarea) {
      console.warn('[MM] Champ de saisie du chat introuvable pour la citation');
      return;
    }

    const formattedQuote = `> « ${synthQuote} »\n`;
    const currentVal = textarea.value || '';

    let newVal = '';
    let newCursorPos = 0;

    if (!currentVal.trim()) {
      newVal = formattedQuote;
      newCursorPos = newVal.length;
    } else {
      // Séparer les blocs par un double saut de ligne sans écraser le texte existant
      const trimmedVal = currentVal.replace(/\n+$/, '');
      newVal = `${trimmedVal}\n\n${formattedQuote}`;
      newCursorPos = newVal.length;
    }

    // 1. Affecter la nouvelle valeur
    textarea.value = newVal;

    // 2. Redonner le focus et positionner le curseur après la citation
    textarea.focus();
    textarea.setSelectionRange(newCursorPos, newCursorPos);

    // 3. Déclencher les événements Angular pour activer le bouton "Envoyer" et l'auto-resize
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.dispatchEvent(new Event('change', { bubbles: true }));

    // 4. Faire défiler le textarea vers le bas pour afficher le curseur actif
    textarea.scrollTop = textarea.scrollHeight;
  }

  /**
   * Gestionnaire du clic sur la pilule "Citer".
   * Utilise le snapshot mémoire en secours si le tap tactile a vidé la sélection native.
   * @param {MouseEvent} e
   */
  function handleQuoteClick(e) {
    e.preventDefault();
    e.stopPropagation();

    isInteractingWithPill = false;
    if (pillInteractionTimer) {
      clearTimeout(pillInteractionTimer);
      pillInteractionTimer = null;
    }

    const selection = window.getSelection();
    const liveText = selection ? selection.toString().trim() : '';
    const rawText = liveText.length >= 2 ? liveText : cachedSelectedText;
    if (!rawText || rawText.length < 2) {
      hideFloatingPill();
      return;
    }

    const synthText = synthesizeQuote(rawText);
    if (synthText) {
      insertQuoteIntoChatInput(synthText);
    }

    // Effacer la sélection native du navigateur
    if (selection && selection.removeAllRanges) {
      selection.removeAllRanges();
    }
    hideFloatingPill();
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 5. Écouteurs de Sélection & Cycle de Vie
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Vérifie la sélection de texte active de manière temporisée (debounced).
   * @param {number} [delay=SELECTION_DEBOUNCE_DESKTOP] - Délai de temporisation en ms.
   */
  function checkSelection(delay = SELECTION_DEBOUNCE_DESKTOP) {
    if (selectionCheckTimeout) {
      clearTimeout(selectionCheckTimeout);
    }
    selectionCheckTimeout = setTimeout(function () {
      selectionCheckTimeout = null;

      if (hasOpenOverlay()) {
        hideFloatingPill();
        return;
      }

      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        hideFloatingPill();
        return;
      }

      const selectedText = selection.toString().trim();
      if (selectedText.length < 3) {
        hideFloatingPill();
        return;
      }

      const range = selection.getRangeAt(0);
      // Valider que le début et la fin de sélection sont situés dans une réponse IA
      if (!isInsideAiMessage(range.startContainer) || !isInsideAiMessage(range.endContainer)) {
        hideFloatingPill();
        return;
      }

      cachedSelectedText = selectedText;
      showFloatingPill(range);
    }, delay);
  }

  /**
   * Mémorise le type de pointeur et masque la pilule si l'utilisateur appuie en dehors.
   * @param {PointerEvent} e
   */
  function handleDocumentPointerDown(e) {
    if (e && e.pointerType) {
      lastInteractionWasTouch = (e.pointerType === 'touch');
    }
    if (quotePill && quotePill.contains(e.target)) {
      return;
    }
    hideFloatingPill();
  }

  /**
   * Déclenche l'évaluation au relâchement souris hors contrôles d'interface.
   * @param {MouseEvent} e
   */
  function handleDocumentMouseUp(e) {
    if (
      e &&
      e.target &&
      typeof e.target.closest === 'function' &&
      e.target.closest(IGNORED_CLICK_ANCESTOR_SELECTOR)
    ) {
      return;
    }
    checkSelection(SELECTION_DEBOUNCE_DESKTOP);
  }

  /**
   * Déclenche l'évaluation après navigation ou sélection au clavier.
   */
  function handleDocumentKeyUp() {
    checkSelection(SELECTION_DEBOUNCE_DESKTOP);
  }

  /**
   * Suit les modifications de sélection (notamment via poignées tactiles Android).
   */
  function handleSelectionChange() {
    if (isInteractingWithPill) return;
    checkSelection(isTouchEnvironment() ? SELECTION_DEBOUNCE_TOUCH : SELECTION_DEBOUNCE_DESKTOP);
  }

  /**
   * Recalcule la position de la pilule lors du défilement du conteneur de discussion.
   */
  function handleScrollCapture() {
    if (quotePill && quotePill.classList.contains('mm-visible')) {
      checkSelection(SCROLL_DEBOUNCE_DELAY);
    }
  }

  /**
   * Initialise le module ChatQuote.
   */
  function initChatQuote() {
    if (isListening) return;

    document.addEventListener('pointerdown', handleDocumentPointerDown, true);
    document.addEventListener('mouseup', handleDocumentMouseUp, true);
    document.addEventListener('keyup', handleDocumentKeyUp, true);
    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('scroll', handleScrollCapture, { capture: true, passive: true });

    isListening = true;
    console.log('[MM] Module ChatQuote (Quote-to-Prompt) initialisé');
  }

  /**
   * Nettoie et désactive le module ChatQuote.
   */
  function cleanupChatQuote() {
    if (!isListening) return;

    document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
    document.removeEventListener('mouseup', handleDocumentMouseUp, true);
    document.removeEventListener('keyup', handleDocumentKeyUp, true);
    document.removeEventListener('selectionchange', handleSelectionChange);
    document.removeEventListener('scroll', handleScrollCapture, { capture: true });

    if (selectionCheckTimeout) {
      clearTimeout(selectionCheckTimeout);
      selectionCheckTimeout = null;
    }
    if (pillInteractionTimer) {
      clearTimeout(pillInteractionTimer);
      pillInteractionTimer = null;
    }

    isInteractingWithPill = false;
    lastInteractionWasTouch = false;

    hideFloatingPill();
    if (quotePill && quotePill.parentNode) {
      quotePill.parentNode.removeChild(quotePill);
    }
    quotePill = null;
    isListening = false;

    console.log('[MM] Module ChatQuote nettoyé');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // Exposition dans le namespace global MM
  // ═══════════════════════════════════════════════════════════════════════

  window.MM.initChatQuote = initChatQuote;
  window.MM.cleanupChatQuote = cleanupChatQuote;
  window.MM.synthesizeQuote = synthesizeQuote; // Exposé pour vérification et tests
})();
