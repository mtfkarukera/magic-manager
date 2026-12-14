# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/) et ce projet respecte une numérotation sémantique `X.Y.Z` (où `X` consacre la maturité stable de production, `Y` la branche d'innovation des 28 sprints majeurs, et `Z` les consolidations et audits qualité).

## [1.29.1] — 2026-12-14

### 📱 Citation Rapide Mobile (`chat-quote.js`) & Cohabitation Overlays
- **Positionnement tactile en bas à droite (`chat-quote.js`, `magic-manager.css`)** : Sur environnement tactile (`pointer: coarse` / `pointerType === 'touch'`), la pilule « Citer » se place désormais en bas à droite sous les poignées de sélection (`+36px`), évitant le masquage par la barre contextuelle native d'Android tout en restant plafonnée au-dessus du champ de saisie. Le comportement Desktop centré au-dessus de la sélection est intégralement préservé.
- **Coordinateur `position: fixed` & `visualViewport`** : Remplacement de `position: absolute` + `window.scrollY` par des coordonnées viewport fixes avec suivi passif du défilement (`scroll`) et zone tactile élargie (`36px`).
- **Résilience tactile (`selectionchange` + snapshot mémoire)** : Ajout de `selectionchange` debouncé (`160ms` tactile / `60ms` Desktop) et d'une copie mémoire `cachedSelectedText` protégée sur `pointerdown` afin d'éviter la perte de sélection avant `click`.
- **Correction de chevauchement sur les menus (`z-index: 950` + garde overlays)** : Abaissement du `z-index` sous `.cdk-overlay-container` (`1000`), masquage actif lorsqu'un menu ou dialogue (`hasOpenOverlay()`) est ouvert, et filtrage des relâchements sur l'UI hors-chat (`⚙️`, onglets, en-tête).

## [1.29.0] — 2026-12-05

### 🖨️ Aperçu PDF / Impression Propre des Notes & Rapports (Support LaTeX Intégral)
- **Nouveau module `studio-pdf.js`** : Ajoute un bouton d'aperçu PDF / impression dans la barre d'actions des **Notes** (éditables et lecture seule) et des **Rapports** du Studio, résolvant à la fois les limitations de Google Docs face au LaTeX et la troncature à 1 page du shell Angular sur Firefox Desktop et Firefox Android.
- **Isolation DOM & Feuille `<style id="mm-print-style">` dynamique (`#mm-print-root` + `@media print`)** : Injecte dynamiquement les règles d'impression en fin de `<head>` pour dominer la cascade Angular Material, déverrouille les conteneurs `flex` et `overflow: hidden`, force un thème papier blanc lisible (même depuis le mode sombre), pagine proprement les tableaux et blocs de code, applique les correctifs KaTeX Firefox (`.katex-mathml` masqué, traits de fraction préservés) et pré-remplit le nom du fichier PDF via `document.title`.
- **Nettoyage LaTeX-Safe & Modale MD3 (`showStudioPdfDialog`)** : Supprime les bandeaux UI parasites (*Afficher X sources*, *Bon/Mauvais rapport*, barres d'outils, overlays d'extensions tierces), convertit en Unicode les commandes LaTeX orphelines laissées en brut dans les notes éditables (`\rightarrow`, `\times`, etc.) et permet de choisir entre **Sans les citations** (par défaut, mémorisé dans `mm_studioPdf_keepCitations`) ou **Avec les citations `[1]`**, tout en protégeant strictement les formules `.katex`/`math`, les blocs de code et les exposants scientifiques (`m²`, `10³`).
- **Stabilité `orchestrator.js` & Intégration complète** : Filtre strict de `listenForPreferenceChanges()` sur `DEFAULT_PREFS` (`mm_feature_*`) pour éviter tout démontage d'UI sur changement de préférence interne, toggle dédié `feature_studioPdf` dans la Popup officielle et les réglages, avec traductions complètes dans les 7 langues (`en`, `fr`, `de`, `es`, `pt`, `ja`, `vi`).

### 🎨 Pack Icônes Material Symbols Outlined & Réalignement « Copier sans sources »
- **Registre centralisé `src/shared/icons.js`** : Introduit les tracés SVG officiels Material Symbols Outlined (`picture_as_pdf`, `content_paste` en `20×20px` sur `viewBox="0 -960 960 960"`) avec synchronisation géométrique sur les boutons natifs adjacents (`syncActionButtonMetrics`).
- **Harmonisation `note-copy.js` & `magic-manager.css`** : Unifie `.mm-viewer-action-btn` pour aligner pixel-perfect `[ PDF ] [ Copier sans sources ] [ Corbeille ]` et corrige le contraste et le halo de survol du bouton Copier en mode clair comme en mode sombre.

## [1.28.10] — 2026-10-28

### 📱 Fiabilisation du Streaming des Boîtes de Code sur Mobile
- **Sentinelle Anti-Streaming Multi-Niveaux (`syntax.js`)** : Détection étendue du bouton d'interruption dans les conteneurs de prompt (`query-input`, `.query-box`, `.chat-input`, `form`) et dans tout le document avec support multilingue complet (`interromp`, `arrê`, `stop`, `cancel`, `halt`, `deten`, `abbrech`) et recherche d'icônes `stop`, éradiquant le faux négatif en mode mobile à onglets.
- **Garde Locale de Stabilisation du Tour (`syntax.js`)** : Interdiction stricte d'exécuter `replaceChild` sur un bloc `<pre>` de la discussion tant que le message de l'IA n'est pas complètement finalisé (vérification de la présence des boutons d'actions finales `Copier la réponse` / `Enregistrer dans une note` / `Pouces`), empêchant définitivement la rupture du flux de rendu d'Angular.
- **Relance Programmée Post-Streaming (`syntax.js`)** : Ajout d'une relance automatique à 600ms pour habiller instantanément les blocs de code dès la fin de génération de la réponse, sans nécessiter de rafraîchissement manuel (`F5`).
- **Calibrage du Debounce (`syntax.js`)** : Ajustement du délai d'attente à 250ms pour laisser les rafales de tokens s'agréger sans sursollicitation DOM.

## [1.28.9] — 2026-10-28

### ♿ Restauration des Couleurs Batch Mobiles & Filtrage Robuste Studio
- **Restauration des Couleurs Sémantiques Mobile (`magic-manager.css`)** : Rétablissement de la palette sémantique sur les boutons batch de l'en-tête mobile (rouge pour la suppression, bleu royal pour le transfert, vert émeraude pour la fusion, anthracite en clair et blanc en sombre pour l'export), garantissant une accessibilité WCAG AA et une distinction visuelle immédiate.
- **Fiabilisation du Détecteur de Panneau Studio (`studio-search.js` & `studio-delete.js`)** : Élimination du sélecteur trop permissif `[class*="studio"]` qui interceptait l'onglet mobile "Studio" ; ciblage direct du parent de `.mm-studio-header-container` ou des conteneurs stricts (`studio-panel`, `section.studio-panel`).
- **Masquage Intégral des Composants Hôtes Studio (`studio-search.js`)** : Application du filtre sur le composant parent hôte (`artifact-library-note`, `artifact-library-item`), garantissant la disparition complète de la ligne (titre, icône, métadonnées, bouton d'options `⋮`) lorsqu'elle ne correspond pas aux filtres actifs.

## [1.28.8] — 2026-10-28

### 🎨 Adaptation Dynamique du Thème (Clair / Sombre) & Fidélité Visuelle
- **Algorithme de Détection en 3 Niveaux (`panel-observer.js`)** : Détection prioritaire des marqueurs natifs de classe Google (`body.dark-theme` / `body.light-theme`), éliminant l'interprétation erronée du thème.
- **Filtrage Strict des Fonds Transparents (`panel-observer.js`)** : Prise en compte du canal alpha (`alpha === 0`) dans l'analyse de couleur calculée, empêchant les conteneurs intermédiaires sans fond (`rgba(0, 0, 0, 0)`) d'être confondus avec du noir pur et de forcer artificiellement le mode sombre.
- **Basculement Réactif à Chaud (`panel-observer.js`)** : Surveillance des mutations d'attributs `class` et `style` sur `document.body` via un observateur dédié, assurant un changement immédiat de couleur des pilules et de l'en-tête collant dès que l'utilisateur modifie le thème dans les réglages de NotebookLM.
- **Harmonisation Mode Clair de l'En-tête Mobile (`magic-manager.css`)** : Déclaration explicite des règles `html[data-mm-theme="light"] .mm-sticky-header` (fond blanc givré `rgba(255, 255, 255, 0.85)` avec bordure claire) et des boutons batch (`background: rgba(0, 0, 0, 0.06)`, couleur `#1f1f1f`).

## [1.28.7] — 2026-10-28

### 📱 Résolution des Anomalies Mobile & En-tête Collant (Sticky Header)
- **Réactivation Synchrone de la Recherche Sources (`panel-observer.js` & `search.js`)** : Réinjection et réaffichage immédiats de la barre de recherche sources (`.mm-search-bar`) dès la fermeture du lecteur de document (`source-viewer`), ainsi que lors de toute interaction panneau debouncée. Élimine le délai de plusieurs minutes et la nécessité de ressortir du carnet.
- **Suppression du Garde-Fou Desktop Bloquant sur Mobile (`search.js`)** : Restriction du contrôle de repli de panneau (`width < 120px`) au seul agencement bureau (`!isMobileLayout`), évitant le masquage intempestif de la barre de recherche lors de l'initialisation de l'onglet sources sur smartphone.
- **Éradication du Blocage Prématuré `!container` (`search.js`)** : Suppression de l'abandon prématuré sur l'absence temporaire du conteneur scrollable des cartes de sources, permettant le montage direct de la barre de recherche dans l'en-tête collant mobile sans attendre l'hydratation Angular complète.
- **Éradication de la Bande Noire Parasite en Lecture (`magic-manager.css` & `panel-observer.js`)** : Masquage systématique de l'en-tête collant mobile (`display: none !important`) en CSS via `:has(source-viewer)` et en JavaScript dans `onPanelMutation` dès qu'un document est en cours de lecture, libérant 100 % de l'espace vertical.
- **Suppression de l'Espace Vide Résiduel au-dessus des Boutons Batch (`magic-manager.css`)** : Neutralisation complète du conteneur `.mm-sticky-header-search:empty` et `:has(.mm-search-bar[style*="display: none"])` (`display: none !important`), annulant le flex gap de 8px au-dessus des 4 boutons d'actions groupées lorsque la recherche est masquée ou en cours de chargement.

## [1.28.6] — 2026-10-26

### 📱 Robustesse Responsive & Recherche Mobile (Sources & Studio)
- **Rattachement DOM Actif des Barres de Recherche (`search.js` & `studio-search.js`)** : Remplacement des sorties prématurées (`display = ''` avec `return;`) par un contrôle systématique de présence dans l'arbre DOM actif (`document.body.contains`). Ré-insertion garantie de la pilule dans l'en-tête collant mobile (`.mm-sticky-header-search`) et le conteneur Studio après recyclage de vue Angular.
- **Élargissement des Sélecteurs du Conteneur d'En-tête Studio (`source-helpers.js`)** : Détection robuste de `section.studio-panel` et `.studio-panel` (au lieu de la seule balise custom `studio-panel`), assurant l'ancrage systématique de `.mm-studio-header-container` en mode étroit.
- **Fiabilisation de la Détection de Mode Document Studio (`studio-search.js`)** : Suppression du faux positif basé sur les chevrons Material (`mat-icon`) du shell mobile ; restriction de la dissimulation de la barre de recherche aux seuls éditeurs et visualiseurs réellement actifs (`form.note-form`, `artifact-viewer`, `note-viewer`).
- **Filet de Sécurité Double-Dispatch sur Onglets Mobiles (`panel-observer.js`)** : Ajout d'un second cycle d'injection retardé à 550ms lors des clics sur les onglets mobiles (`[role="tab"]`), rattrapant les transitions CSS lentes d'Angular Material et garantissant la présence des barres de recherche dès l'hydratation terminée.

### 🗑️ Fiabilisation des Suppressions RPC
- **Prise en Charge des Réponses RPC à Résultat `null` (`rpcclient.js`)** : Autorisation explicite de `result === null` via `RPC_ALLOW_NULL_RESULT` pour les mutations de suppression Google (`tGMBJ`, `AH0mwd`, `V5N4be`, `WWINqb`, `GyzE7e`, `J7Gthc`), éliminant l'exception `RpcApiChangedError` qui faisait échouer silencieusement les suppressions individuelles et du Studio.
- **Format de Paramètres Standardisé pour `deleteArtifact` (`rpcclient.js`)** : Alignement de la signature et du payload RPC sur la structure officielle `[[typeCode], artifactId]`.

## [1.28.5] — 2026-10-26

### 🛡️ Sécurité Anti-Leak & Packaging Conforme
- **Sanctuaire d'Exclusion `.web-ext-ignore`** : Exclusion stricte de `submission_kit.md`, `package.json`, `package-lock.json`, `audit_report.md` et des fichiers de travail internes pour garantir zéro fuite documentaire dans les archives distribuées `.xpi`.
- **Conformité CSP MV3 Outillage (`tools/test-table.js`)** : Remplacement d'`eval()` par l'API sécurisée `vm.runInThisContext()` de Node.
- **Assainissement Manifeste (`manifest.json`)** : Suppression de la déclaration d'icône 96px manquante dans `icons/`.
- **Sécurisation Réseau des Médias (`export-utils.js`)** : Validation stricte des protocoles autorisés (`https:`, `blob:`, `data:`) et restriction de `credentials: 'include'` exclusivement aux domaines officiels de Google lors du pré-chargement des images d'export PDF.

### ⚙️ Robustesse RPC, Synchronisation Popup & Correction Fusion
- **Correctif Bloquant Batch RPC (`rpcclient.js`)** : Déclaration locale des accumulateurs dans `sendBatchMultiple`, éliminant le `ReferenceError` et restaurant à 100 % la suppression groupée directe de sources sans dégradation séquentielle.
- **Persistance du Toggle Citation Rapide (`popup.js`)** : Intégration de `mm_feature_chatQuote: true` dans `DEFAULT_PREFS`, assurant la synchronisation fidèle de l'interrupteur dès l'ouverture de la popup.
- **Rendu Purge de `PDF-Simple` & Échappement HTML (`merge.js` & `note-copy.js`)** : Suppression intégrale des balises HTML parasites (`<h1>`, `<p>`, `<hr>`) dans le PDF Simple fusionné au profit d'un texte pur structuré, et échappement automatique systématique via `window.MM.escapeHtml` sur tous les titres et corps HTML.
- **Orchestration Réactive Élargie (`orchestrator.js` & `panel-observer.js`)** : Initialisation fiable de l'observateur central pour l'ensemble des modules dépendants (`search`, `merge`, `syntax`, `chatExport`) et ré-injection du bouton de transfert individuel dans `onPanelMutation`.

### ♿ Accessibilité Numérique WCAG 2.1 AA & Navigation Clavier
- **Harmonisation Bi-Thème Caméléon (`magic-manager.css`)** : Extension de `html[data-mm-theme="dark"|"light"]` sur l'ensemble des modales `.mm-dialog`, des en-têtes collants, des boutons batch et des sélecteurs de carnets, éliminant tout décalage de contraste texte/fond lors d'une divergence thème OS vs thème NotebookLM.
- **Contraste Lisible Bandeau Popup (`popup.css`)** : Calibrage du fond de `<code>` (`rgba(0,0,0,0.08)` en clair / `0.14` en sombre) garantissant un ratio de contraste supérieur à 4.5:1.
- **Focus Visible Universel & Modales Accessibles (`magic-manager.css`, `merge.js`, `transfer.js`, `studio-search.js`)** : Extension du focus ring double-anneau MD3 à tous les boutons d'actions, restauration du focus clavier déclencheur à la fermeture des modales, et pilotage au clavier (`Escape`, `aria-expanded`, `role="dialog"`) du popover de filtres du Studio.

### 🎨 Finitions Material Design 3 & Ergonomie
- **Badges Web Rétablis (`magic-manager.css`)** : Prise en charge de la classe `.mm-source-badge--web` pour doter les sources Web et vidéos YouTube de leur couleur bleue dédiée `#4285f4`.
- **Alignement Pixel-Perfect des Actions Individuelles (`magic-manager.css`)** : Calage du bouton de suppression sur `36×36px` et icône `20×20px` pour une parfaite symétrie avec l'export et le transfert.
- **Grille de Formats de Fusion 2×2 (`magic-manager.css`)** : Disposition en grille équilibrée éliminant la compression textuelle dans la boîte de dialogue de fusion.

## [1.28.4] — 2026-09-29

### 💬 Citation Synthétique de Réponses dans le Chat (Quote-to-Prompt)
- **Module Modulaire Dédié (`chat-quote.js`)** : Nouveau composant autonome injecté au surlignage de texte dans n'importe quelle bulle de réponse de l'IA.
- **Synthèse Calibrée à 80 Caractères** :
  - *Extrait court (≤ 80 car.)* : Conservation intégrale du texte sélectionné sans altération.
  - *Extrait long (> 80 car.)* : Découpage intelligent « Tête + Queue » (`~35 car. [...] ~30 car.`) calé proprement sur les frontières de mots entiers pour préserver le sens sans saturer le champ de prompt.
- **Bouton Flottant Material Design 3 (`.mm-floating-quote-pill`)** : Mini-bulle d'action compacte (32px, `border-radius: 9999px`, élévation Level 2) avec icône `format_quote`, positionnée dynamiquement sur la sélection et immunisée contre la désélection native via `e.preventDefault()`.
- **Support Multi-Citations Cumulatif Réactif** : Concaténation automatique avec double saut de ligne sans écraser le texte déjà présent dans le chat, synchronisation réactive avec le modèle Angular (`input`/`change`) pour déclencher l'auto-resize (`cdkTextareaAutosize`) et activer le bouton « Envoyer » natif de NotebookLM.
- **Intégration Complète & Localisation** : Toggle dédié `feature_chatQuote` dans le popup et le menu de réglages in-page, avec traductions dans les 7 langues supportées (FR, EN, DE, ES, PT, JA, VI).

## [1.28.3] — 2026-09-28

### 🎨 Détection Dynamique du Thème DOM & Parité Visuelle Caméléon (Sources & Studio)
- **Détection Dynamique par le DOM Réel (`panel-observer.js` & `orchestrator.js`)** : Fin des suppositions basées sur les Media Queries OS (`prefers-color-scheme`) ou les tokens Angular internes de Google. Implémentation d'une détection par calcul de luminance sRGB de l'arrière-plan effectif de NotebookLM (`getComputedStyle`), positionnant dynamiquement l'attribut `data-mm-theme="dark|light"` sur l'élément racine `<html>`.
- **Harmonisation Caméléon des Pilules de Recherche (`magic-manager.css`)** :
  - *Mode Sombre* : Fond discret anthracite `#282a2c !important` (couleur 1:1 exacte des cartes du Studio de NotebookLM), texte clair `#e3e3e3`, bordure subtile `rgba(255, 255, 255, 0.12)` et disparition totale de tout éclat blanc aveuglant.
  - *Mode Clair* : Fond gris doux Google `#f1f3f4 !important`, texte sombre `#1f1f1f`, bordure fine `#dadce0`.
- **Transparence Absolue du Conteneur Studio (`magic-manager.css`)** : Suppression intégrale de tout fond, bordure ou ombre parasite sur `.mm-studio-header-container` et `.mm-studio-search-wrapper`. Seul l'input textuel porte la forme de pilule, éliminant tout rectangle résiduel non transparent.
- **Harmonisation Géométrique 1:1** : Hauteur unifiée à 40px, rayon plein (`border-radius: 9999px`), marges identiques (`8px 12px`) et positionnement symétrique des boutons d'actions (croix de réinitialisation à 46px, détection doublons / filtres à 10px).
- **Adoucissement des Boutons d'Action Actifs (`magic-manager.css`)** : Remplacement des fonds bleus massifs et criards par un halo translucide Material 3 discret et élégant (`rgba(66, 133, 244, 0.16)`).

### 💬 Refonte Iconographique du Bouton Sauvegarde Chat (Piste A)
- **Bouton d'Icône GM3 Circulaire (`chatexport.js` & `magic-manager.css`)** : Suppression du label textuel encombrant au profit d'un bouton d'icône rond 32×32px Material 3 discret et réactif, inséré proprement dans `.bottom-right-container` avant l'indicateur de sources sans risque de chevauchement.

## [1.28.2] — 2026-08-16

### 🔄 Synchronisation Bidirectionnelle & Persistance des Sélections par UUID (Desktop ↔ Mobile)
- **Synchroniseur Intelligent par UUID Réel (`source-helpers.js` & `source-badges.js`)** : Correction du comportement natif d'Angular dans NotebookLM (qui réinitialise toutes les cases à 17/17 lors du premier montage responsive d'une vue). Mémorisation continue des choix de l'utilisateur sous forme de `Set` d'UUIDs v4 backend (`data-mm-source-id`) et restauration instantanée post-redimensionnement (`desktop → mobile` et `mobile → desktop`).
- **Immunité Totale aux Doublons & Ajouts de Sources** : L'utilisation de l'identifiant immuable UUID élimine tout risque de confusion entre documents portant le même nom et garantit la conservation de la sélection même en cas d'insertion de sources par le Clipper.

### 📱 Robustesse Responsive & Persistance des Boutons d'Actions
- **Déduplication & Détection Checkboxes (`source-helpers.js`)** : Filtrage strict par carte source unique (`Set(seenCards)`) et priorité à la propriété native `cb.checked === true` sur les inputs `<input type="checkbox">`. Élimination définitive des faux décomptes résiduels ou doublons parent-enfant (`[role="checkbox"]` vs `<input>`).
- **Événements Réactifs Délégués (`panel-observer.js`)** : Ajout d'un écouteur `change` délégué sur le panneau des sources et interception instantanée des clics sur la ligne « Tout sélectionner » (`handlePanelClickCapture`), assurant un recalcul immédiat des boutons batch dès qu'une case est cochée ou décochée.
- **Préservation Non-Destructive de l'En-Tête Collant Mobile (`search.js`)** : Suppression de l'instruction destructrice `mobileHeader.remove()`, garantissant la visibilité et la persistance continue des 4 boutons d'actions batch sur mobile.
- **Fiabilisation de la Détection de Layout Responsive (`panel-observer.js`)** : Détection multi-critères combinant la présence de la barre d'onglets (`[role="tablist"]`), la visibilité physique simultanée des panneaux et la Media Query `min-width: 960px`.

### 🎯 Standardisation Stricte de l'Ordre des Boutons Batch (Desktop = Mobile)
- **Harmonisation Ergonomique Unifiée (`export.js`, `transfer.js`, `merge.js`, `batch-delete.js`)** : Disposition strictement identique des 4 actions par lot sur tous les layouts : `[ ⬆ Export ]  [ ➔ Transfert ]  [ [+] Fusion ]  [ 🗑 Suppression ]`.
- **Double Verrouillage DOM & CSS Flexbox (`magic-manager.css`)** : Séquençage ordonné à l'insertion et affectation explicite des propriétés `order: 10`, `20`, `30`, `40`, sécurisant la position du bouton de suppression rouge tout à droite en zone de sécurité.

### 💬 Ciblage Hermétique de l'Export Discussion vers Studio (`chatexport.js`)
- **Isolation Discussion & Anti-Collision Fast Research** : Recherche scopée à l'intérieur du conteneur de discussion (`section.chat-panel`, `query-input`) avec exclusion formelle de tout champ de saisie situé dans le panneau des sources ou lié à Fast Research.
- **Bascule d'Onglet Mobile Automatique** : Activation transparente de l'onglet Discussion en mode mobile avant l'envoi du prompt si un autre onglet était actif.

## [1.28.1] — 2026-08-15

### 🏷️ Transition Majeure vers la Version de Production Stable (v1.X.X)
- **Maturité Logicielle (`1.28.1`)** : Passage officiel du cycle de développement initial `0.X.X` au palier de production stable `1.X.X`. Le chiffre `1` consacre la maturité et la robustesse de l'extension pour une utilisation quotidienne et professionnelle fiable, tout en conservant l'historique et la continuité de nos 28 sprints d'innovation (`.28`) et de consolidation qualité (`.1`).

### 🛡️ Architecture Résiliente, Safe Runner & Robustesse DOM Studio
- **Isolation Étanche des Modules (*Safe Runner* dans `panel-observer.js`)** : Encapsulation de chaque module d'injection (Syntaxe, Badges, Suppression Studio, Recherche Studio, Copie de note, Actions individuelles) dans son propre bac à sable d'exécution `safeExecute`. Élimination totale de tout effet domino lors d'une mutation inattendue du DOM d'Angular.
- **Alignement Pixel-Perfect Absolu (`studio-delete.js`)** : Encapsulation locale de l'icône dans un conteneur 24x24px (`mm-studio-icon-wrapper`) avec centrage absolu 50%/50% (0 pixel de décalage), injection idempotente et nettoyage réversible (*unwrapping* propre dans `cleanupStudioDelete()`).
- **Zone Tactile 24x24px & Clic Infaillible (`studio-delete.js`)** : Élévation de surface à `z-index: 25` et interception `stopPropagation` sur toute la zone 24x24px de l'icône. Cliquer sur l'icône/case sélectionne immédiatement la carte sans jamais ouvrir la note (le clic sur le titre ouvre la note).
- **Persistance Physique du Bouton Batch Studio (`studio-delete.js`)** : Détection des nœuds détachés (`!document.body.contains(batchDeleteWrapper)`), assurant la réinjection continue du bouton rouge « Supprimer la sélection » lors des redimensionnements de fenêtre (Desktop $\leftrightarrow$ Mobile) et des bascules d'onglets.
- **Gouvernance & Sanctuarisation ADR (`AGENTS.md`)** : Enregistrement de l'Architecture Decision Record officiel pour immuniser le wrapper d'icône contre les faux positifs lors des audits futurs.
- **Élasticité Bidirectionnelle de la Barre des Sources (`magic-manager.css`)** : Déverrouillage Flexbox sans plancher (`min-width: 0 !important; width: 100%; box-sizing: border-box;`) et plafonnement strict (`max-width: calc(100% - 32px)`), permettant à la barre de recherche des sources de s'étirer et de se comprimer continuellement avec troncature du placeholder (`text-overflow: ellipsis`) lors des réductions de volet.
- **Nettoyage Coloration Syntaxique (`syntax.js`)** : Restauration propre des éléments `<pre><code>` natifs dans `cleanupSyntax()`.

### ♿ Accessibilité Numérique WCAG 2.1 AA & Affordance Renforcée
- **Chorégraphie d'Affordance Progressive (`magic-manager.css`)** :
  - *Au repos* : Interface 100% native Google, zéro case visible.
  - *Survol de la carte* : Case révélée nettement à `opacity: 0.75` avec icône estompée à 15%.
  - *Survol direct de la zone 24x24px / Focus clavier* : Case à 100% nette, micro-zoom tactile `scale(1.15)` et halo bleu Material 3 éclatant (`box-shadow: 0 0 0 4px rgba(66, 133, 244, 0.4)`).
  - *Carte sélectionnée* : Surlignage bleuté doux et bordure gauche Material (`border-left: 3px solid var(--mm-primary)`).
- **Contraste Lisible en Mode Clair (`popup.css`)** : Correction du ratio de contraste sur le bandeau d'avertissement (`color: var(--warning-text, #5a3b00)`).
- **Navigation Clavier Intégrale de la Popup (`popup.css`)** : Masquage accessible des cases à cocher avec prise en charge du focus visible (`:focus-within`), permettant la navigation au `Tab` et la bascule à l'`Espace` sur l'ensemble des 12 fonctionnalités.
- **Internationalisation Multilingue Popup (`popup.html` & `popup.js`)** : Intégration des attributs `data-i18n` et de `applyI18n()` pour une traduction dynamique instantanée dans les 7 langues supportées.
- **Finition Material Design 3 (`magic-manager.css`)** : Rayon de courbure `--mm-radius-lg` à 16px pour les modales et déduplication des keyframes d'animation CSS (`@keyframes mm-spin`).

## [0.28.0] — 2026-08-14

### 📦 Export par Lot ZIP avec Déduplication & Modale Glassmorphism
- **Déduplication des Noms de Fichiers ZIP (`export-utils.js`)** : Intégration de la fonction `getUniqueZipFileName(existingNames, rawTitle, extension)` dans la boucle de création d'archive ZIP, garantissant des noms uniques (`titre.md`, `titre (2).md`) sans écrasement en cas de doublons de titres.
- **Modale de Progression Glassmorphism (`dialogs.js` & `magic-manager.css`)** : Implémentation soignée de `showProgressDialog` avec backdrop blur 20px, coins arrondis 16px, barre de progression fluide et retour d'état en temps réel.

### 💬 Export du Chat Fiabilisé (Note par défaut + Garde-fou 15 000 chars + Repli Verbatim)
- **Sauvegarde par défaut en Note (`chatexport.js`)** : Enregistrement de l'historique de discussion mot pour mot via RPC direct (`CYK0Xb` + `cYAfTb`) en arrière-plan.
- **Garde-fou 15 000 Caractères & Modale de Repli (`dialogs.js`)** : Détection automatique des discussions volumineuses (>15 000 chars) ou erreurs API ouvrant `showChatExportFallbackDialog` avec 2 options :
  - *Option 1* : Téléchargement direct du fichier `.md` sur le poste.
  - *Option 2* : Envoi automatique du prompt internationalisé calibré (`chatExportStudioPromptText`) dans le chat pour génération d'un rapport Studio Verbatim par l'IA.
- **Support International 7 Langues (`_locales/`)** : Déclinaison complète des textes et prompts en FR, EN, DE, ES, PT, JA, VI avec validation 100% `check-i18n.js`.

### 📋 Bouton « Copier sans sources » Universel (Studio .md & Notes classiques)
- **Détection Polymorphe Studio & Notes (`note-copy.js`)** : Détection universelle des documents Markdown ouverts dans le Studio (`input.artifact-title` se terminant par `.md` ou `.markdown`) et des Notes classiques.
- **Ancrage Ergonomique & Zéro Altération DOM Angular** : Bouton injecté à gauche de `expand_content` en mode Desktop et dans la barre d'en-tête en mode Mobile, sans perturber la réconciliation Angular.
- **Extraction Dual-MIME Intégrale & Éradication `codeCopier`** : Extraction sémantique préservant la mise en page riche (titres `<h1>`-`<h2>`, listes, blocs de code propres sans mot parasite `codeCopier` ni résidu de barre d'outils d'édition), et écriture Dual-MIME (`text/plain` Markdown + `text/html`) dans le presse-papier avec confirmation visuelle.

### 🔍 Visibilité Dynamique de la Pilule de Recherche Studio
- **Masquage Intelligent en Mode Consultation / Édition (`studio-search.js`)** : Détection structurelle différentielle masquant automatiquement la pilule de recherche et son conteneur d'en-tête dès qu'un document, une note ou un artéfact est ouvert pour offrir un confort de lecture maximal sans obstruction visuelle. Réapparition instantanée dès le retour à la grille de cartes du Studio.

## [0.27.0] — 2026-08-02

### 🎯 Refonte du Moteur de Détection des Doublons (Zero False-Positives)
- **Détection Unifiée 100% Contenu** : Suppression du rapprochement préliminaire par titres (`findTitleDuplicates`), source récurrente de faux positifs sur les séries de documents aux titres similaires (*"Rapport V1" vs "Rapport V2"*).
- **Échantillonnage Optimisé (5 000 caractères)** : Analyse sémantique basée sur l'extraction des 5 000 premiers caractères de chaque source (~3 pages A4), permettant de dépasser le boilerplate d'en-tête et de capturer l'empreinte sémantique exacte des documents.
- **Micro-Animations de Progression** : Feedback visuel dynamique immédiat (`.mm-scanning`) sur le bouton de détection pendant la phase de scan RPC asynchrone.

### 🎨 Adaptation Bi-Thème (Clair/Sombre) & Logo Officiel Popup
- **Popup Native Bi-Thème (`popup.css`)** : Support automatique du mode clair (Material 3 fond blanc/surface `#f8f9fa` et contrastes WCAG AA) et bascule instantanée sans latence vers le thème sombre glassmorphic via `@media (prefers-color-scheme: dark)`.
- **Logo Officiel Brand (`popup.html`)** : Remplacement de l'emoji puzzle 🧩 par l'image officielle de la marque Magic Manager (`/icons/icon-32.png`).
- **Version Dynamique (`popup.js`)** : Hydratation automatique de la version de release depuis `browser.runtime.getManifest().version`.

## [0.26.4] — 2026-07-31

### 🚀 Améliorations UX & Permissions Dynamiques
- **Popup de Réglages Officielle** : Le panneau de paramétrage (les 12 toggles de fonctionnalités) a été migré de l'engrenage in-page ⚙️ vers une Popup native propre accessible directement depuis l'icône Magic Manager dans la barre d'outils de Firefox.
- **Détection Dynamique 1-Clic de Permission** : La Popup intègre un vérificateur dynamique (`browser.permissions.contains`). Si l'accès à `notebook.google.com` est désactivé par Firefox suite à la migration de domaine de Google, un bandeau 1-clic apparaît et permet d'accorder la permission instantanément sans passer par `about:addons`.

## [0.26.3] — 2026-07-31

### Correctif Critique — Permissions d'Hôte Firefox MV3 (`host_permissions`)
- 🔴 **Correctif Injection Automatique Firefox MV3 (`manifest.json`)** : Ajout explicite de la section `host_permissions` (`*://notebooklm.google.com/*`, `*://notebook.google.com/*`). Sous Firefox MV3, l'absence de déclaration explicite dans `host_permissions` classait le nouveau domaine `notebook.google.com` en permission facultative désactivée par défaut dans `about:addons`, empêchant l'injection automatique sans basculement manuel de l'utilisateur.

## [0.26.2] — 2026-07-31

### Correctif Critique — Migration vers notebook.google.com
- 🔴 **Migration URL Google (Breaking Change côté serveur)** : Google a migré l'application Gemini Notebook du domaine `notebooklm.google.com` vers `notebook.google.com` dans la nuit du 30 au 31 juillet 2026, rendant Magic Manager inopérant sur tous les appareils.
- 🔧 **`manifest.json`** : Ajout de `*://notebook.google.com/*` dans la liste `matches` des content scripts (les deux domaines sont désormais supportés simultanément pour assurer la rétro-compatibilité).
- 🔧 **`src/api/rpcclient.js`** : Remplacement des 3 URLs d'endpoint hardcodées (`https://notebooklm.google.com/_/LabsTailwindUi/data/batchexecute` et `https://notebooklm.google.com/upload/_/`) par `window.location.origin` dynamique — l'extension s'adapte désormais automatiquement à tout domaine Google hébergeant l'application.
- 📄 **`PRIVACY_POLICY.md`** : Mise à jour pour mentionner les deux domaines officiels supportés.
- 📄 **`README.md`** : Mise à jour des liens vers le nouveau domaine principal `notebook.google.com`.

## [0.26.1] — 2026-07-28

### Corrigé — Hotfix : Boîtes de Code & Coloration Syntaxique en Mode Desktop
- 🔴 **Correctif Bloquant Coloration Syntaxique (`syntax.js`)** : Précision du sélecteur anti-streaming (ciblage strict du bouton d'arrêt actif dans la discussion) et découplage de la garde `contenteditable` (scopée uniquement sur l'éditeur de notes du Studio via `isInsideStudioEditor`).
- ⚡ **Optimisation Observer Desktop (`panel-observer.js`)** : Ajout de retries d'hydratation post-chargement (500ms, 1500ms, 3000ms) pour garantir la capture du fil de discussion dès qu'Angular termine son rendu RPC en mode Desktop.

## [0.26.0] — 2026-07-26

### Corrigé & Amélioré — Sprint 12 : Correctifs Post-Audit & Finitions Anti-Régression
- 🔴 **Correctif Bloquant Studio (`source-helpers.js`)** : Qualification de `createElement` par `window.MM.createElement` dans `getOrCreateStudioHeaderContainer()` pour éliminer le `ReferenceError` empêchant l'injection du conteneur d'en-tête Studio.
- 🔴 **Correctif Majeur Batch RPC (`rpcclient.js`)** : Refonte du dépouillement des réponses dans `sendBatchMultiple` par index positionnel, garantissant une association 1:1 fidèle entre les requêtes et leurs résultats serveur (élimine les faux succès lors des suppressions en lot).
- 🟠 **Sécurisation Transfert Inter-Carnets (`transfer.js`)** : Ajout d'un fuzzy matching par sous-chaîne pour la résolution des titres de sources RPC, et protection du cas `sourceId === null` dans `resolveTransferStrategy` (marqué `unsupported` au lieu de lever une exception).
- 🎨 **Glassmorphism Dark Mode Mobile (`magic-manager.css`)** : Rétablissement de `backdrop-filter: blur(12px)` sur `.mm-sticky-header` en mode sombre (remplace `background: inherit` qui annulait l'effet frost).
- 🎨 **Conteneur Unifié Studio CSS (`magic-manager.css`)** : Classe `.mm-studio-header-container` dédiée avec séparateur visuel `border-bottom`, remplaçant les styles inline JS.
- ♿ **Contraste Badge Local WCAG AA (`magic-manager.css`)** : Couleur `.mm-source-badge--local` portée de `#9aa0a6` (2.8:1) à `#757575` (4.6:1) en mode clair.
- ♿ **Accessibilité Switches (`settings.js`)** : Ajout de `role="switch"` sur les toggles de paramétrage pour une annonce correcte par les lecteurs d'écran.
- 🧹 **Version Dynamique (`orchestrator.js`)** : Remplacement du log hardcodé `v0.13.0` par `browser.runtime.getManifest().version`.
- ⚡ **Micro-Interactions Boutons (`magic-manager.css`)** : Ajout de `transform: scale(1.05/0.96)` sur les `.mm-btn-icon` pour un feedback tactile premium au survol et au clic.

## [0.25.0] — 2026-07-26

### Ajouté & Amélioré — Sprint 11 : Conteneur Unifié d'En-tête Studio & Ordre CSS Garanti
- 📐 **Conteneur Unifié (`source-helpers.js`)** : Introduction du helper partagé `window.MM.getOrCreateStudioHeaderContainer` créant un conteneur d'en-tête dédié `.mm-studio-header-container` au sommet de `<studio-panel>`.
- 📌 **Stabilité Ordre Strict CSS (`studio-search.js` & `studio-delete.js`)** : Slot 1 (`order: 1`) réservé pour la barre de recherche fixe tout en haut, Slot 2 (`order: 2`) réservé pour le bouton de suppression sous la barre.
- 🛡️ **Zéro Condition de Course SPA** : Résolution complète des problèmes de ré-injection lors des navigations entre les notes, artéfacts et le Studio.

## [0.23.0] — 2026-07-26

### Ajouté & Amélioré — Sprint 10 : Correction du Filtre Studio par ID & Sélecteurs Structuraux
- 🎯 **Couplage Certifié par UUID (`studio-search.js`)** : Refonte du moteur de classification des cartes du Studio en associant chaque carte DOM à son UUID unique croisé avec les données RPC (`cFji9` / `gArtLc`), éliminant 100 % des collisions textuelles.
- 📦 **Catégorie "Autre" Fonctionnelle (`studio-search.js`)** : Prise en charge automatique des éléments hors-spectre 1-9 (expérimentaux ou futurs) dans le filtre du Studio.
- 🧩 **Centralisation Helper Studio (`source-helpers.js`)** : Helper partagé `window.MM.getStudioCardUuid` réutilisable par tous les modules (filtrage, suppression).

## [0.22.3] — 2026-07-26

### Corrigé — Sprint 9.3 Correctif : Rafraîchissement Dynamique & Purge des Boutons Batch
- 🔄 **Rafraîchissement UI après Suppression (`batch-delete.js`)** : Déclenchement automatique de `dispatchCentralInjections()` à la fin du traitement par lot pour recompter les éléments réels du DOM.
- 🧹 **Purge Immédiate à 0 Source (`export.js`, `transfer.js`, `merge.js`, `batch-delete.js`)** : Retrait garanti du DOM et réinitialisation du verrou d'idempotence dès que le nombre de sources sélectionnées tombe à 0.

## [0.22.2] — 2026-07-26

### Corrigé — Sprint 9.2 Correctif : Exposition RPC YouTube & Transfert Natif YouTube
- 🎬 **Exposition RPC YouTube (`rpcclient.js`)** : Définition de `url: url || youtubeUrl` et `youtubeUrl` dans l'objet de retour de `getNotebookSources` pour transmettre l'URL réelle des vidéos YouTube au moteur de transfert.
- 🚀 **Transfert Natif YouTube (`transfer.js`)** : Réimportation certifiée des vidéos YouTube sous leur format natif via `addYoutubeSource` lors du transfert inter-carnets.

## [0.22.1] — 2026-07-26

### Corrigé — Sprint 9.1 Correctif : Transfert Natif des PDF Web & Vidéos YouTube
- 🌐 **Transfert Natif des PDF Web (`transfer.js`)** : Détection unifiée des URL HTTP/HTTPS (dont les fichiers PDF distants) pour effectuer le transfert via `addUrlSource` au lieu de créer une note texte.
- 🎬 **Transfert Natif YouTube (`transfer.js`)** : Prise en compte unifiée des URL YouTube (`source.url`) et du type `kind = 9` pour réimporter la vidéo YouTube dans le carnet cible via `addYoutubeSource`.

## [0.22.0] — 2026-07-25

### Ajouté & Amélioré — Sprint 9 : Moteur de Provenance des Sources (Local vs Drive vs Web)
- 🔍 **Moteur de Résolution de Provenance (`source-helpers.js`)** : Implémentation de `getSourceProvenance(srcInfo)` pour croiser avec précision les 14 codes RPC avec la présence d'un `driveFileId` et d'une URL Web (`http/https`).
- 🏷️ **Badges Bicanaux Enrichis (`source-badges.js`)** : Stockage des métadonnées RPC complètes dans `sourceTypesCache` et affichage d'icônes et d'infobulles d'origine dédiées pour distinguer les documents Locaux (`▢`), Google Drive (`🔄`) et Web (`🌐`) pour tout type de fichier (PDF, MD, Audio, CSV).

## [0.21.1] — 2026-07-25

### Corrigé — Sprint 8 Correctif : Résolution du blocage d'Export Chat
- 🐛 **Correction d'Argument HTML→Markdown (`chatexport.js`)** : Transmission de `clone.innerHTML` à `window.MM.convertHtmlToMarkdown()` pour résoudre l'erreur d'argument DOM et rétablir instantanément l'export des tours de chat dans les notes du Studio.
- 🛡️ **Tolérance Universelle des Types (`html-to-md.js`)** : Extension de `convertHtmlToMarkdown` pour accepter indifféremment les chaînes HTML `string` et les nœuds DOM (`Element` / `Node`).

## [0.21.0] — 2026-07-25

### Ajouté & Amélioré — Sprint 8 : Nettoyage & Conversion Markdown de l'Export Chat
- 📝 **Conversion HTML→Markdown Enrichie (`chatexport.js`)** : Intégration du moteur Turndown (`window.MM.htmlToMarkdown`) lors de la création de notes depuis le chat pour préserver l'intégralité du Markdown (titres, gras, listes puces, tableaux et blocs de code).
- 🧹 **Purification des Scories UI (`chatexport.js` & `html-to-md.js`)** : Dépouillement strict des wrappers de coloration syntaxique (`.mm-code-block`, `.mm-code-header`, `.mm-code-copy-btn`) et ajout d'une règle Turndown `mmCodeBlock` garantissant des blocs de code Markdown ` ```lang ... ``` ` d'une pureté absolue sans résidus textuels ("Copier", etc.).

## [0.20.2] — 2026-07-25

### Corrigé — Sprint 7 Final : Raccordement Couleur Sombre #23262b & Nettoyage Popover
- 🎨 **Raccordement Teinte Sombre (#23262b) (`magic-manager.css`)** : Recalibrage de la variable `--mm-surface` et du fond de `.mm-studio-search` à `#23262b` en mode sombre pour une intégration 100% invisible sans aucune différence de ton avec Gemini Notebook.
- 🧹 **Nettoyage Popover (`settings.js`)** : Supprimé le bouton "×" superflu dans le titre du popover (qui se ferme naturellement au clic extérieur ou Échap), éliminant au passage l'avertissement de console `Clé i18n manquante: close`.

## [0.20.1] — 2026-07-25

### Corrigé — Sprint 7 Rectificatif : Repositionnement Engrenage & Pilule Studio Opaque
- ⚙️ **Positionnement Mobile au Cercle Rouge (`magic-manager.css`)** : Déplacement de l'engrenage fixe à `bottom: 76px; left: 16px;` sur mobile (< 768px), libérant 100% du champ de frappe du chat ("Posez une question...").
- 📦 **Popover Classique Restauré (`settings.js` & `magic-manager.css`)** : Suppression de la Bottom Sheet géante. Restauration du popover compact d'origine (240px) s'élevant au-dessus du cercle rouge, avec garde anti-débordement à droite (`safeLeft`).
- 🎨 **Pilule du Studio Opaque (`magic-manager.css`)** : Remplacement de la transparence par un fond opaque natif (`background: var(--mm-surface)`) pour que les cartes défilent proprement sous la pilule lors du scroll.

## [0.20.0] — 2026-07-25

### Ajouté & Amélioré — Sprint 7 : Ergonomie Visuelle & Adaptations Mobile
- 🎨 **Épuration de la Pilule du Studio (`magic-manager.css`)** : Suppression du fond flou translucide (`backdrop-filter`) autour de `.mm-studio-search` pour un fond uni 100% propre qui épouse la surface du Studio (`background: inherit`).
- 📱 **Popover Mobile Bottom Sheet (`settings.js` & `magic-manager.css`)** : Transformation du popover de configuration en une fiche ancrée au bas de l'écran (Bottom Sheet) sur mobile (`@media (max-width: 768px)`), libérant intégralement la zone de saisie du chat ("Posez une question...").
- ✖️ **Bouton de fermeture tactile (`settings.js`)** : Ajout d'un bouton de fermeture en en-tête du panneau des paramètres pour une fermeture fluide et intuitive sur smartphone.

## [0.19.1] — 2026-07-25

### Corrigé — Sprint Audit : Robustesse, Sécurité, Accessibilité & Design Material Design 3

**Robustesse & Sécurité**
- 🛑 **Annulation d'export batch effective (`export.js`)** : Le flag `isCancelled` est désormais vérifié dans la boucle `for` d'export par lot. L'annulation interrompt réellement les requêtes RPC et le téléchargement du ZIP.
- 🔒 **Troncation des logs RPC (`rpcclient.js`)** : L'aperçu de la réponse brute en cas d'erreur `RpcApiChangedError` est réduit de 500 à 80 caractères et nettoyé des retours à la ligne pour éviter toute fuite de données privées.
- ⏱️ **Timeout Blob URL étendu (`export-utils.js`)** : Le délai de révocation `URL.revokeObjectURL` passe de 10 à 60 secondes pour sécuriser le téléchargement des gros fichiers ZIP.

**Accessibilité (WCAG 2.1 AA)**
- ♿ **`aria-label` sur le champ de recherche (`transfer.js`)** : L'input de recherche de la modale de transfert inter-carnets a désormais une étiquette accessible explicite, conforme aux critères WCAG 3.3.2 et 4.1.2.
- ♿ **`aria-label` sur le bouton "×" (`studio-delete.js`)** : Le bouton de réinitialisation de la sélection du Studio a un nom accessible explicite pour les lecteurs d'écran.

**Design & CSS — Migration Material Design 3**
- 🎨 **Micro-interactions MD3 (`magic-manager.css`)** : Suppression de tous les `translateY(-1px)` au hover et `scale(0.97)` au active (9 occurrences). Remplacement par `filter: brightness()` conforme aux State Layers MD3 — l'extension ne trahit plus son injection.
- 🌑 **Palette Google Grays (`magic-manager.css`)** : Migration de tous les gris bleutés Tailwind Slate (`rgba(30,41,59,*)` / `rgba(15,23,42,*)`) vers les gris neutres Google (`rgba(41,42,45,*)` / `rgba(32,33,36,*)`) sur 11 occurrences dark mode.
- ✨ **Animation modale MD3 (`magic-manager.css`)** : Remplacement de la courbe élastique (bounce) par la courbe "Emphasized Decelerate" `cubic-bezier(0.05, 0.7, 0.1, 1)` de Material Design 3.
- 💍 **Focus ring doux (`magic-manager.css`)** : Remplacement de l'outline agressif par un double-anneau `box-shadow` (surface + primary) conforme MD3.
- 🪟 **Glassmorphism sublimé (`magic-manager.css`)** : Ajout d'une fine ombre interne blanche (`inset 0 1px 1px rgba(255,255,255,0.1)`) sur les surfaces vitrées dark mode (popover et dialog) pour simuler l'éclairage du verre poli.

## [0.19.0] — 2026-07-25

### Corrigé — Stabilisation du Streaming IA, Coloration Studio & Confinement CSS (`syntax.js` & `magic-manager.css`)
- 🛑 **Garde Anti-Streaming IA (`syntax.js`)** : Détection de la sentinelle `isStreamingActive()` (bouton stop/spinner). Interdiction stricte de toute manipulation DOM pendant l'écriture active de l'IA, éliminant le gel des boîtes de code à 10 lignes sans nécessiter de rafraîchissement (`F5`).
- 🍃 **Retour à la ligne automatique (`magic-manager.css`)** : Application de `white-space: pre-wrap` et `word-break: break-word` sur `.mm-code-block pre`, éliminant définitivement l'ascenseur horizontal (scrollbar) au pied des boîtes de code longues.
- ✨ **Restitution sur les Notes Figées (`syntax.js`)** : Élargissement du scan à `document.body` pour réautoriser les superbes boîtes de code `mm-code-block` (avec coloration et bouton "Copier") sur toutes les notes du Studio en **lecture seule**.
- 🛡️ **Périmètre d'Éditabilité Strict** : Maintien de l'interdiction ciblée exclusivement sur les conteneurs modifiables (`[contenteditable="true"]`), garantissant zéro bégaiement sur l'éditeur rich-text.

## [0.18.1] — 2026-07-25

### Corrigé — Boîtes de Code Sublimées sur les Notes en Lecture Seule (`syntax.js`)
- ✨ **Restitution sur les Notes Figées** : Suppression du blocage global `.studio-panel` pour réautoriser l'application des superbes boîtes de code `mm-code-block` sur les notes en lecture seule.

## [0.18.0] — 2026-07-25

### Corrigé — Sprint 6 : Protection isContentEditable & Résolution du Bégaiement de Note (`syntax.js` & `chatexport.js`)
- 🛡️ **Garde de Sécurité `isContentEditable` (`syntax.js`)** : Interdiction absolue d'injecter des boîtes de code et des wrappers sur les éléments modifiables (`[contenteditable="true"]`, `.studio-panel`, `.note-editor`). Élimination 100% définitive du bégaiement et des boucles d'injection `codeCopier` observées en mode mobile sur les notes éditables.
- 🎨 **Maintien du Rendu Sublimé** : Les blocs de code dans la Discussion et les notes figées en lecture seule conservent toute leur coloration syntaxique et leurs boutons de copie.
- 🧹 **Nettoyage à l'Export (`chatexport.js`)** : Filtrage automatique des éléments d'en-tête d'UI du chat (`.mm-code-header`, `.mm-code-lang`, `.mm-code-copy-btn`) lors de l'exportation pour garantir des notes sauvegardées 100% pures.

## [0.17.4] — 2026-07-25

### Corrigé — Pilule Compacte et Respirante (`magic-manager.css`)
- 🍃 **Respiration Verticale Spacieuse** : Réduction ajustée de la hauteur de la pilule d'export du chat mobile de **38px à 30px**, avec icône à **16px** et typographie affinée à **12px**.
- ✨ **Élimination de l'effet d'étau** : La pilule flotte à présent avec un padding naturel de 5px au-dessus et en-dessous au centre de la barre d'action.

## [0.17.3] — 2026-07-25

### Ajouté — Pilule d'Action Tactile Complète avec Texte sur le Chat Mobile (`chatexport.js` & `magic-manager.css`)
- 📱 **Pilule Tactile Ergonomique** : Transformation de l'icône d'export du chat en mode mobile en une **pilule d'action complète** (`[ 📥 Sauvegarder ]`), assortie en tout point aux boutons de lot du panneau des sources.
- 🎯 **Surface de frappe élargie (150px × 38px)** : Zone tactile spacieuse, facile à attraper au pouce sur mobile, avec texte explicitif localisé et icône intégrée.

## [0.17.2] — 2026-07-25

### Corrigé — Transparence Native & Effet Hover du Bouton Chat (`magic-manager.css`)
- ✨ **Suppression du Fond Fixe au Repos** : Le bouton `.mm-chat-export-btn` est désormais 100% transparent au repos (`background: transparent !important`), éliminant tout pavé ou surbrillance permanente.
- 🎨 **Alignement 1:1 Material Google** : Dimensions rondes exactes de **40px × 40px** avec un survol translucide élégant (`:hover`), parfaitement identiques aux boutons voisins `tune` et `more_vert`.

## [0.17.1] — 2026-07-25

### Corrigé — Bouton d'Export du Chat Ergonomique sur Mobile (`magic-manager.css`)
- 🎯 **Ciblage DOM Précis (`.configure-settings-button-tab-view-container`)** : Stylisation du bouton d'export de chat `.mm-chat-export-btn` en une pilule tactile ronde de **38px × 38px** avec fond translucide (`rgba(255, 255, 255, 0.08)`), bordure sub-subtile et icône SVG de **20px**.
- 📱 **Confort Tactile** : Résolution du bouton étriqué sur mobile pour offrir une zone de frappe immédiate et confortable.

## [0.17.0] — 2026-07-25

### Ajouté & Amélioré — Sprint 5 : Finitions CSS & Ergonomie Mobile
- 🎨 **Harmonisation des fonds sombres** : Remplacement des fonds sombres rectangulaires en dur (`#1e1e1e`) sur la pilule Studio et le header mobile par `background: inherit` pour épouser le fond natif de Google Gemini Notebook sans démarcation visuelle.
- 📱 **Ergonomie Mobile du Chat** : Agrandissement et mise en conformité tactile (zone d'appui 40px × 40px) du bouton d'export du Chat (`.mm-chat-export-btn`) et des icônes d'action du panneau Discussion en mode mobile.

## [0.16.8] — 2026-07-24

### Ajouté — Politique de Confidentialité & Kit de Soumission AMO
- 🔒 **Privacy Policy** : Création du fichier public `PRIVACY_POLICY.md` à la racine pour assurer la transparence requise par Mozilla AMO.
- 📦 **Kit de Soumission** : Génération du kit de soumission AMO complet avec toutes les descriptions et whiteboard.
- 🏷️ **Documentation** : Mise à jour des badges de version et des documentations d'architecture.

## [0.16.7] — 2026-07-24

### Corrigé — Retour à la Suppression RPC et Masquage par UUID Pur (`studio-delete.js`)
- ⚡ **Suppression RPC Silencieuse** : Retour aux appels RPC rapides (`AH0mwd` / `V5N4be`) exécutés en arrière-plan sous une seule modale globale de validation (suppression fluide et rapide).
- 🎯 **Masquage Ciblé par UUID** : L'animation visuelle en opacité s'applique exclusivement sur la carte portant l'UUID unique de la note supprimée.
- 🛡️ **Parade Anti-Recyclage d'Angular** : Réinitialisation automatique des styles d'opacité/visibilité sur l'hôte au moment de l'injection pour guérir tout recyclage ou réutilisation de nœud DOM par `ngFor`.
- 🔑 **Identification Unique native** : Élimination complète de toute béquille par titre ou index dans la sélection de cartes.

## [0.16.6] — 2026-07-24

### Corrigé — Alignement sur la Suppression Native d'Angular (`studio-delete.js`)
- 🔄 **Alignement Natif** : Remplacement de l'exécution RPC manuelle par la simulation de clic sur les actions de menu de suppression d'Angular (comme dans `delete.js`).
- 🛡️ **Zéro Conflit d'Hydratation** : C'est Angular lui-même qui exécute la suppression et nettoie son `ViewContainerRef` sans aucune réutilisation fantôme ni masquage CSS destructeur.
- ⚡ **Gestionnaire d'Observer** : Pause temporaire du `studioObserver` pendant la séquence de suppression pour éviter les faux déclenchements et resets.

## [0.16.5] — 2026-07-24

### Corrigé — Extraction d'UUID par `aria-labelledby` & Clés d'Isolation Homonymes (`studio-delete.js`)
- 🎯 **Capture `aria-labelledby`** : Extraction directe de l'UUID natif Google inscrit sur le bouton principal des cartes Angular (`aria-labelledby="note-labels-[UUID]"`).
- 🛡️ **Clés d'Isolation d'Index** : Génération d'une clé d'isolation par carte (`title:...__idx:pos`) en fallback ultime pour garantir que 2 cartes homonymes du DOM possèdent toujours des identifiants distincts.

## [0.16.4] — 2026-07-24

### Corrigé — Protection de Rendu & Ré-hydratation Angular (`studio-delete.js`)
- 🛡️ **Protection `*ngFor` Angular** : Suppression du retrait brut `card.remove()` qui altérait le `ViewContainerRef` d'Angular et masquait les cartes homonymes voisines.
- 🎨 **Masquage Doux CSS** : Transition d'opacité et masquage `display: none` de la carte hôte sans destruction du nœud DOM.
- ⚡ **Ré-hydratation Automatique** : Déclenchement automatique de `dispatchStudioInjections()` post-RPC pour synchroniser l'affichage Angular de manière transparente.

## [0.16.3] — 2026-07-24

### Corrigé & Refondu — Câblage Direct des Checkboxes par `data-mm-uuid` (`studio-delete.js`)
- 🎯 **Câblage Direct par UUID (`data-mm-uuid`)** : Les checkboxes du Studio stockent désormais l'UUID natif Google (`checkbox.dataset.mmUuid`) dès leur injection.
- ⚡ **Gestionnaire d'État Immuable (`selectedUuids`)** : Remplacement du Set d'indices positionnels par un Set d'UUIDs réels. La suppression s'exécute directement sur l'UUID coché sans passer par le DOM ou l'ordre des éléments.
- 📜 **Traçabilité DevTools** : Ajout de logs explicites `[MM] StudioDelete : suppression de l'UUID natif [UUID]`.

## [0.16.2] — 2026-07-24

### Corrigé — Résolution par UUID natif Google depuis le DOM (`studio-delete.js`)
- 🎯 **Extraction directe d'UUID DOM (`getStudioCardUuid`)** : Extraction chirurgicale des UUIDs natifs inscrits par Google dans les attributs HTML (`id="note-labels-[UUID]"` et `jslog="..."`).
- ⚡ **Suppression Sans Ambigüité** : Suppression exacte de la carte cochée sur le serveur RPC `AH0mwd` sans dépendre du titre ni de l'ordre d'affichage.

## [0.16.0] — 2026-07-24

### Corrigé & Optimisé — Sprint d'Optimisation v0.16.0 (Audit & Analyse d'Impact Systémique)
- 🎯 **Correction chirurgicale du Studio (`studio-delete.js`)** :
  - **Match par ID unique (`data-note-id`)** : Suppression intégrale du matching par titre (`dbItems.find(...)`). Chaque note du Studio est désormais associée à son ID serveur unique avec déduplication via `usedIds.has(item.id)`, résolvant définitivement la suppression accidentelle de notes homonymes (ex: 2 notes "Test Note").
- ⚡ **Robustesse Observer & RPC (`panel-observer.js`, `rpcclient.js`, `merge.js`)** :
  - **Filtres d'observation réactifs** : Restauration systématique de `attributes: true` et `attributeFilter` dans `panelObserveOptions` lors de la réactivation de l'observer central.
  - **Appel Namespace Sécurisé** : Utilisation explicite du namespace `window.MM.getCheckedSourceCheckboxes()` au clic sur le bouton de fusion pour éviter toute `ReferenceError`.
  - **Nettoyage RPC** : Suppression de la seconde déclaration redondante de `addDriveSource` dans `rpcclient.js`.
- ♿ **Accessibilité WCAG 2.1 AA & Règle 14 (`settings.js`, `dialogs.js`, `transfer.js`)** :
  - **Focus Trap** : Ajout du confinement de navigation clavier `Tab` / `Shift+Tab` dans le popover de réglages.
  - **Radiogroup ARIA** : Structuration sémantique `role="radiogroup"` sur la liste d'options d'exportation.
  - **Suppression Dialogue Bloquant** : Remplacement du fallback `window.prompt()` par `window.MM.showPromptDialog` (Règle 14).
- 📦 **Packaging & Packaging Ignoré (`.web-ext-ignore`)** :
  - Correction du motif d'exclusion (`tasks.md` → `task*.md`) pour empêcher l'inclusion des fichiers de suivi interne dans les binaires `.xpi`.

## [0.15.1] — 2026-07-23

### Nouveautés — Sprint 4 (Studio & Note Copy)
- 📋 **Sprint 4 : Copie Note Sans Sources (`note-copy.js`)** :
  - **Injection Réactive & Finition Design (`note-copy.js` & `magic-manager.css`)** : Injection dynamique du bouton `[ 📋 ]` (aligné à 40px × 40px et 24px d'icône) immédiatement à gauche du bouton de suppression natif (corbeille) dans l'en-tête de la note (`<note-editor>`).
  - **Prise en charge Dual-MIME (`ClipboardItem`)** :
    - Format `text/plain` : Conversion du HTML de la note en **Markdown GFM riche** (`#`, `**`, `-`, `| tableaux |`) via Turndown (`html-to-md.js`).
    - Format `text/html` : Émission du HTML visuel épuré sans aucune citation, permettant un collage parfait dans Google Docs, MS Word et LibreOffice.
  - **Normalisation Sémantique HTML5** : Traduction dynamique des Web Components Tailwind Angular (`.paragraph.heading3` → `<h3>`, `.paragraph.normal` → `<p>`, `.paragraph.blockquote` → `<blockquote>`, `.paragraph.list-item` → `<li>`) pour garantir une restitution Markdown aérée et structurée dans CotEditor, Obsidian et VSCode.
  - **Extraction Précise du Titre** : Extraction stricte de la valeur du champ d'en-tête `<input class="note-header__editable-title">` sans capture du texte des icônes Material.
  - **Nettoyage Chirurgical des Citations** : Suppression des ancres `sup`, boutons `.citation-marker`, `.xap-inline-dialog` et icônes d'accès restreint `lock` / `more_horiz`.

## [0.14.9] — 2026-07-23

### Nouveautés & Correctifs UX (Sprints 1, 2 & 3)
- 🔁 **Sprint 1 : Toggle du Popover de Réglages (`settings.js`)** :
  - Inversion directe de l'état ouvert/fermé du popover de configuration au clic sur l'icône engrenage dans le header.
- 🎯 **Sprint 2 : Anti-cochage Automatique (`Viewer-Close` Strategy)** :
  - Capture chirurgicale de la provenance du clic (checkbox intentionnelle vs carte de source pour lecture).
  - Introduction du registre de source auto-cochée (`autoCheckedByViewerTitle`) alimenté lors de la lecture d'une source non préalablement sélectionnée.
  - Décochage automatique propre via un `.click()` natif déclenché lors de la fermeture du `source-viewer` (délai de 300ms post-mutation), synchronisant le modèle Angular.
- 🔍 **Sprint 3 : Persistance du Mode Doublons (`search.js`)** :
  - **Option B (Affichage complet)** : Conservation de 100% des sources du carnet visibles dans le panneau (`card.style.display = ''`) lors de l'activation du dédoublonnage, avec injection des badges colorés sur les paires/groupes.
  - **Cache Mémoire Réactif (`duplicateCache`)** : Mémorisation de l'instantané du test de doublons, permettant une réhydratation réactive (< 3ms) à la fermeture du `source-viewer` sans aucun recalcul CPU ni appel RPC.
  - **Invalidation Intelligente** : Vidage automatique du cache et réinitialisation si une source est ajoutée/supprimée ou lors d'un changement de carnet.
- 📱 **Correction Bouton Transfert Batch en Mode Mobile (`transfer.js` & `panel-observer.js`)** :
  - Support complet du layout responsive mobile et redirection vers l'en-tête collant (`.mm-sticky-header-actions`).
  - Ajout des appels `updateBatchTransferButtonState()` dans les hooks de cycle de vie `onLayoutResize` et `handleTabClick` de `panel-observer.js`.
- ⚡ **Optimisation Majeure des Performances DOM (`source-helpers.js`)** : Restriction ciblée de l'heuristique de recherche sémantique du conteneur des sources, éliminant les reflows et scans CPU excessifs sur l'ensemble de la page.
- 🛡️ **Robustesse & Gestion d'Erreurs (`export.js` & `merge.js`)** : Encapsulation globale des opérations asynchrones `startBatchProcess` et `runMergeProcess` dans des blocs `try/catch/finally` avec dialogues d'erreur explicites.
- ♿ **Accessibilité WCAG 2.1 AA (`merge.js` & `search.js`)** :
  - Liaisance sémantique label↔input via `htmlFor` et `id` dans le formulaire de fusion.
  - Ajout des attributs `aria-pressed` dynamiques sur les boutons de sélection de format de fusion.
  - Annonce vocale dynamique de la progression de fusion via `role="status"` et `aria-live="polite"`.
  - Calcul dynamique de contraste texte/fond conforme WCAG AA sur les badges de doublons HSL.
- 🎨 **Design System & Polissage CSS (`magic-manager.css`)** :
  - Centralisation des couleurs d'action dans des Custom Properties CSS avec adaptation complète en mode sombre.
  - Restauration de l'effet d'éclairage de bord (*Rim Lighting*) `box-shadow inset` en Dark Mode sur les popovers et boîtes de dialogue modales.
  - Dynamisation du halo de focus sur les champs via `color-mix()` et adaptation responsive `min(320px, 100%)`.
  - Ajout d'une micro-animation cinématique `scale(0.8) → scale(1)` sur l'apparition des boutons de réinitialisation de recherche.
- 🌍 **Internationalisation** : Prise en charge à 100% des nouvelles clés d'erreur dans les 7 langues de l'extension.

## [0.14.8] — 2026-07-22

### Corrigé & Poliment (Audit de Code)
- 🔒 **Conformité Règle 11 (Zero innerHTML)** : Remplacement de l'affectation `innerHTML` dans `merge.js` (L344) par une construction DOM sémantique via `document.createElement()` et `replaceChildren`.
- ⚡ **Robustesse & Fuites de Mémoire (Studio Delete & Search)** :
  - Déconnexion temporaire de `studioObserver` pendant `injectStudioCheckboxes` dans `studio-delete.js` éliminant les boucles de mutations CPU.
  - Détachement propre des handlers de clics sur les onglets mobiles `[role="tab"]` dans `cleanupStudioDelete()`.
  - Retrait inconditionnel de l'écouteur `document` du popover de filtres dans `studio-search.js`.
- ⚡ **Résolution de la Race Condition (`settings.js`)** : Annulation du timer `outsideClickTimeoutId` via `clearTimeout` lors de la fermeture du popover de réglages.
- 🎨 **Polissage UI Glassmorphism & Micro-animations (`magic-manager.css`)** : Adoucissement de l'opacité des contours translucides (*Rim Light*) de `0.45` à `0.15`, ajout d'un reflet interne `box-shadow inset`, et harmonisation des surprétentions tactiles de survol (`scale(1.02)`).

## [0.14.7] — 2026-07-22

### Corrigé & Amélioré
- 📱 **Positionnement Mobile Option 1 (Poussée à Gauche & Centrage Vertical)** : Positionnement du bouton d'exportation du chat (`.mm-chat-export-btn`) à l'extrême gauche de la sous-barre mobile (sous l'onglet Discussion) via `margin-right: auto` en Flexbox, et centrage vertical parfait avec `align-self: center`. Mode Desktop 100% inchangé.

## [0.14.6] — 2026-07-22

### Corrigé
- 📱 **Ancrage Précis du Bouton Chat Export en Mode Mobile** : Ciblage direct de la sous-barre d'outils mobile située sous les onglets (Ligne 4, contenant les icônes `tune` et `more_vert`). Correction du ciblage qui s'orientait à tort vers les div internes masqués du chat. Suppression des fallbacks dangereux. Branche Desktop 100% inchangée.

## [0.14.5] — 2026-07-21

### Corrigé
- 📱 **Correction Définitive du Bouton Chat Export en Mode Mobile** : Réécriture complète de la branche Mobile de `findChatPanelHeader()` pour scoper la recherche d'icône (`tune`) au `chatPanel` au lieu du document entier. Élimine les faux positifs causés par les classes Angular obfusquées matchées par `.closest()` avec des sélecteurs de sous-chaîne CSS trop larges (`[class*="tab-header"]`). Branche Desktop 100% intacte (logique v0.14.1).

## [0.14.4] — 2026-07-21

### Corrigé
- 📱 **Repositionnement Hermétique Chat Export (Desktop / Mobile)** : Séparation stricte de l'ancrage du bouton d'exportation de conversation (`.mm-chat-export-btn`). Sur Desktop, restauration à 100% du code v0.14.1 éprouvé (affichage en haut à gauche de la colonne Discussion). Sur Mobile, ancrage ciblé sur la sous-barre sous l'onglet actif sans aucune régression.

## [0.14.3] — 2026-07-21

### Corrigé
- 📱 **Correctif de Positionnement Chat Export Mobile** : Exclusion stricte de tout composant d'entrée / clavier d'émojis (`DIV.emoji-keyboard__toolbar`) et détection prioritaire de la sous-barre de conversation via l'emplacement des icônes d'actions natives (`tune` / `more_vert`). Le bouton d'exportation se place à 100% à l'extrême gauche de la sous-barre en mode mobile (à gauche des réglages).

## [0.14.2] — 2026-07-21

### Corrigé & Amélioré
- 📱 **Repositionnement du Bouton d'Export Chat en Mode Mobile** : Déplacement du bouton d'exportation de conversation (`.mm-chat-export-btn`) en mode mobile depuis la barre d'onglets principale (`mat-tab-header`) vers la sous-barre d'outils du panneau Discussion (à l'extrême gauche, avant les réglages).
- 🏷️ **Support des Badges Deep Research & Cartes Tronquées** : Prise en charge des points de suspension Unicode `…` (`\u2026`) et correspondance flexible par sous-chaîne dans `source-badges.js`. Attribution systématique de la catégorie locale (`[ ▢ ]`) en fallback, garantissant 100% de badges sur le panneau des sources.

## [0.14.1] — 2026-07-21

### Corrigé & Ajouté
- 🔄 **Transfert Individuel en Consultation de Source** : Ajout d'un bouton de transfert indigo 🔄 placé directement dans l'en-tête de consultation d'une source (`source-viewer`), entre le bouton d'exportation 📤 et la corbeille 🗑️.
- 🛠️ **Correctif d'Exécution Inter-carnets** : Encapsulation de la chaîne modale/progression (`startTransferProcess`) résolvant le bug `openTransferModal is not defined` et harmonisation de la clé i18n (`transferButton`).
- 📄 **Résolution MIME Type Google Drive** : Prise en charge automatique des types MIME spécifiques par type (`kind === 2` pour Google Slides, `kind === 14` pour Google Sheets, `kind === 1` pour Google Docs).

## [0.14.0] — 2026-07-21

### Ajouté
- 🔄 **Copie Inter-Carnets (Sprint 6)** : Copie directe de sources sélectionnées vers n'importe quel autre carnet sans quitter le carnet actif.
  - 🌐 **Ré-import natif** : Les sources Google Drive (Docs, Sheets, Slides), Web et YouTube sont automatiquement ré-importées de façon native (100% de fidélité).
  - 📝 **Conversion intelligente fallback** : Les fichiers locaux (PDF, DOCX, texte, images) sont extraits en HTML puis convertis en Markdown enrichi via Turndown.
  - 📋 **Interface de sélection & progression** : Recherche en temps réel parmi vos carnets, détection de capacité (sources max par carnet), et modalité de suivi de progression avec annulation gracieuse.
  - ⚡ **Résilience & anti-rate-limiting** : File d'attente asynchrone avec espacement de 400ms et retry automatique par type.

## [0.13.0] — 2026-07-21

### Ajouté & Modifié (Release Publique AMO)
- 🚀 **Version Majeure Publique AMO** : Publication de la version v0.13.0 regroupant l'ensemble des fonctionnalités et optimisations de la roadmap (Sprints 3 à 7.2) :
  - 🔎 **Recherche & Filtres Studio** : Recherche textuelle et filtres par types d'artéfacts (audio, cartes mentales, quiz, etc.) avec le raccourci dédié `Cmd/Ctrl+Shift+L`.
  - 📤 **Exports & Fusions Riche vs Simple** : Modes Riche (Markdown/PDF structurés via Turndown & jsPDF avec images et tableaux) et Simple (texte brut garanti 100% non-tronqué par RPC `hizoJc`).
  - ⚠️ **Alerte de troncature proactive** : Encadrement visuel préventif sur les risques de coupures réseau pour les fichiers volumineux.
  - 🗑️ **Suppression en lot du Studio & Empreinte de liste** : Sélection sécurisée avec protection anti-desynchronisation.
  - 🔄 **Stabilité & Gestion Inter-carnets** : Réinitialisation automatique intelligente au changement de carnet et préservation du contexte lors de la lecture d'artéfacts.

## [0.12.2] — 2026-07-21

### Corrigé
- ⌨️ **Raccourci Clavier Studio** : Remplacement du raccourci `Option/Alt + Shift + F` par `Cmd/Ctrl + Shift + L` pour éliminer le conflit avec la composition de caractères diacritiques sous macOS (`Ï`/`ƒ`) et garantir un focus instantané sur la recherche du Studio.

## [0.12.1] — 2026-07-21

### Corrigé
- 🐛 **Stabilité du Studio au clic sur un artéfact** : Correction d'une réinitialisation intempestive du Studio déclenchée lors de l'ouverture d'un viewer de note ou d'artéfact. Les variables `lastFetchedNotebookId` et `lastNotebookId` sont désormais conservées pendant le masquage temporaire des panneaux au sein du même carnet.

## [0.12.0] — 2026-07-21

### Corrigé
- 🔄 **Réinitialisation automatique des filtres** : Détection du changement de carnet ou du retour à la liste principale via `getActiveNotebookId()` et réinitialisation synchrone de tous les filtres de recherche (sources et Studio) afin d'éviter la persistance intempestive de requêtes et le masquage accidentel des éléments dans les nouveaux carnets.

## [0.11.1] — 2026-07-21

### Corrigé
- 🔘 **Anomalie de sélection & surbrillance** : Correction de la désynchronisation dans les dialogues modaux d'export et de fusion où la coche du bouton radio ne correspondait pas à l'élément de liste mis en surbrillance bleue (causée par l'application de `checked="false"` traitée par le navigateur comme un élément activé).
- ⚙️ **Helper DOM createElement** : Correction de la gestion des propriétés booléennes (`checked`, `disabled`, `readOnly`, `required`) qui sont désormais appliquées comme des propriétés DOM directes et non plus comme des attributs HTML textuels.

## [0.11.0] — 2026-07-21

### Ajouté
- 🗂️ **Généralisation des modes Riche vs Simple** : Intégration globale des modes "Markdown Riche", "Markdown Simple", "PDF Riche" et "PDF Simple" pour l'exportation individuelle, par lot et la fusion de sources.
- ⚡ **Extraction simple non-tronquée** : Implémentation du mode "Markdown Simple" (extraction de texte brut via le RPC `hizoJc` en format `[2],[2]`) assurant une extraction 100% complète et sans risque de coupure réseau pour les fichiers volumineux.
- ⚠️ **Alerte de troncature proactive** : Ajout d'une détection intelligente côté client (basée sur la taille du payload et la présence d'images base64) avec affichage d'un encadré d'avertissement dans les modales et d'alertes explicites après exportation/fusion si un document a été tronqué par les limites serveurs de Google.

## [0.10.1] — 2026-07-21

### Modifié & Corrigé
- 📁 **Horodatage par défaut** : Ajout automatique de la date et de l'heure (`YYYY-MM-DD_HHhmm`) aux noms des fichiers exportés individuellement (Markdown, PDF) et aux archives ZIP d'export en lot.
- 🔗 **Robustesse de la fusion (Correspondance des sources)** : Normalisation et retrait des extensions de fichiers lors du matching par titre dans `findSourceIdByTitle` pour éviter le saut silencieux de fichiers lors de la fusion ou de l'export par lot.
- 🧮 **Tableaux Markdown** : Ajout d'un pré-nettoyage du DOM dans le convertisseur `html-to-md.js` pour supprimer les nœuds de texte vides et éléments HTML invalides entre les lignes `<tr>`, empêchant l'aplatissement sur une seule ligne.
- 📊 **Tableaux PDF** : Refonte complète de `renderTable` pour calculer dynamiquement la hauteur de ligne par cellule en fonction de l'enveloppement du texte multi-lignes, éliminant la troncature à la première ligne.
- 📜 **Pagination dynamique et non-troncature (PDF)** : Rendu ligne par ligne avec détection dynamique de sauts de page dans `walkDOM` pour les nœuds textuels et les blocs de code longs (`pre`), corrigeant la troncature du texte (slides Google Slides et longs documents fusionnés).
- 🧹 **Anti-artéfact PDF** : Ajout de la sanitisation des caractères Unicode complexes non supportés par Helvetica (WinAnsi) dans `sanitizePdfText` pour éviter l'apparition de symboles corrompus comme `% Ø=P²`.

## [0.10.0] — 2026-07-20

### Ajouté
- 📦 **Dépendances tierces** :
  - Intégration de `turndown.js` (v7.2.0, build UMD non-minifié) et `turndown-plugin-gfm.js` (build UMD) sous le dossier `lib/` pour la conversion robuste HTML→Markdown.
- 📝 **Conversion HTML→Markdown enrichie** :
  - Création du module `src/shared/html-to-md.js` pour encapsuler TurndownService.
  - Ajout de 5 règles de nettoyage personnalisées pour le HTML Google (classes de styles de texte gras/italique obfusquées, suppression des spans vides, images de secours sans alt, filtrage des balises script/style).
- 📄 **Exportation et Fusion en PDF Structuré** :
  - Rendu riche du PDF via un Walker DOM récursif manuel CSP-safe sans dépendances externes.
  - Prise en charge sémantique de la structure : titres (H1-H6), gras/italique inline (avec helper `withFont` résolvant les fuites de police), blocs de code (Courier 9pt, fond gris arrondi, espaces préservés), blockquotes (italique, ligne latérale grise), tableaux HTML simples.
  - Pipeline d'images robuste : téléchargement asynchrone des images de session avec credentials, conversion Canvas en base64 offscreen et injection conditionnelle.
- 📦 **Modale d'exportation riche par lot** :
  - Intégration d'un dialogue à radio-boutons avec descriptions détaillées pour choisir entre Markdown, PDF Simple et PDF Structuré.

### Modifié & Refactorisé
- 🔄 **Orchestrateur & Manifest** : Version bump à 0.10.0 et configuration de l'ordre de chargement des scripts.
- 🔧 **Dual-mode RPC** : Mise à jour de `getSourceContent` pour interroger le mode HTML structuré (`[3],[3]`) en priorité, avec extraction en 3 fonctions (dispatcher, HTML, texte) et repli explicite vers le texte brut en cas d'absence du HTML.
- 🛠️ **Factorisation export/merge** : Suppression de plus de 150 lignes dupliquées entre `export.js` et `merge.js` au profit d'un module partagé `src/shared/export-utils.js`.
- ⚙️ **Sécurisation anti rate-limiting** : Passage du délai d'attente asynchrone entre deux extractions de sources à 400ms.

## [0.9.1] — 2026-07-20

### Corrigé & Refactorisé
- 🔁 **Studio — Refonte complète du système de sélection** :
  - **Suppression du système RPC/Cache/debounce** : Retrait intégral de `cachedDbItems`, `fetchStudioItemsLocal`, `syncTimeout`, `previousOrderIds`, `wasEditingNote`, et de l'attribut `data-mm-id` (7 variables d'état et ~260 lignes supprimées) pour simplifier le cycle de vie.
  - **Empreinte de liste DOM (fingerprint)** : La sélection est désormais gérée exclusivement côté DOM sans aucun appel réseau régulier. Une empreinte `titre1||titre2||...` est capturée au premier cochage et comparée à chaque cycle du MutationObserver.
  - **Détection instantanée de tout changement** : Tout renommage, ajout, suppression ou réordonnancement de la liste déclenche immédiatement une réinitialisation de la sélection avec alerte utilisateur.
  - **Sélection par index positionnel** : Les items sélectionnés sont référencés par leur position dans le DOM (index entier) au lieu d'un ID serveur, éliminant les problèmes d'homonymes et de désynchronisation.
  - **RPC uniquement à la suppression** : Le serveur n'est interrogé qu'au moment du clic « Supprimer », permettant la prise en charge transparente des doublons de titres.
- 🔧 **Studio — Fausse alerte « Sélection réinitialisée » pendant le delete** : Vissage de la réinitialisation de la sélection en tout début de suppression RPC séquentielle, évitant les déclenchements du MutationObserver lors du démontage successif des cartes par Angular.

## [0.9.0] — 2026-07-20

### Ajouté
- 🔍 **Recherche dans le Studio** :
  - **Pilule de recherche fixe** : Ajout d'un champ de recherche textuelle debouncé (150ms) positionné de façon fixe sous l'en-tête du Studio, respectant le masquage automatique en mode consultation d'artéfacts.
  - **Filtres par type d'artéfact** : Implémentation d'un popover multi-sélection pour filtrer dynamiquement les éléments par type (Résumé audio, Rapports, Résumé vidéo, Quiz, Cartes mentales, Infographies, Présentations, Tableaux, Notes).
  - **Détection DOM intelligente** : Détection automatique du type d'artéfact depuis le texte de l'icône Material de la carte.
  - **Raccourci clavier** : Liaison avec le raccourci `Alt+Shift+F` (ou `Option+Shift+F`) pour focaliser instantanément l'input Studio.
  - **Paramétrage utilisateur** : Ajout du toggle `feature_studioSearch` dans les réglages de l'extension pour activer ou désactiver entièrement la fonctionnalité.
  - 🧹 **Tout désélectionner (Studio)** : Ajout d'un bouton × de réinitialisation à côté du bouton de suppression par lot pour décocher instantanément tous les artéfacts sélectionnés.

### Corrigé
- 🔧 **Studio — Boucle infinie d'injections** : Suppression de l'appel à `updateBatchDeleteButtonState()` depuis `injectStudioCheckboxes()` dans `studio-delete.js`, qui causait une boucle infinie de mutations DOM.
- 🔧 **Studio — Popover de filtres insensible aux clics** : Isolation du popover de filtres par type d'artéfact de l'interception Angular via `stopPropagation` sur les clics.
- 🔧 **Studio — Amorce du cache RPC** : Remplacement de l'appel inconditionnel à `applyFilters()` par un appel direct et conditionnel à `fetchStudioItems()` lors de l'initialisation.
- 🔧 **Studio — Correction du crash de suppression par lot (ReferenceError)** : Restauration de la définition locale de `studioPanel` dans `handleBatchDeleteClick` résolvant l'alerte « Erreur lors de la suppression » qui bloquait les actions batch.

## [0.8.1] — 2026-07-19

### Ajouté
- 🗑️ **Suppression par lot (sources et Studio)** :
  - **Infrastructure batch multi-RPC** : Ajout des fonctions `encodeBatchRpcRequests` et `sendBatchMultiple` dans `rpcclient.js` pour regrouper plusieurs requêtes RPC différentes dans un seul POST réseau `batchexecute`.
  - **Module batch-delete.js** : Suppression par lot des sources via checkboxes natives du panneau sources, avec repli automatique sur une suppression séquentielle (rate limit de 300ms) en cas d'échec global.
  - **Module studio-delete.js** : Suppression par lot des notes et artéfacts du Studio, avec injection dynamique de checkboxes au survol, mapping automatique titre ↔ ID via RPCs `cFji9` (GET_NOTES_AND_MIND_MAPS) et `gArtLc` (LIST_ARTIFACTS).
  - **Intégration et UX** : Ajout d'un toggle d'activation dédié `feature_batchDelete` dans le popover de réglages pour activer/désactiver l'ensemble de la suppression batch. Styles CSS dédiés, prise en charge de l'en-tête mobile collant et du ResizeObserver.

### Corrigé
- 🗑️ **Studio & Mobile** :
  - Remplacement de la suppression batch par une suppression séquentielle asynchrone avec un délai de 400ms pour contourner le blocage du serveur Google sur les requêtes multi-RPC hétérogènes ou redondantes.
  - Nettoyage et démontage automatique des checkboxes de layout obsolète (Desktop vs Mobile) sur les cartes réutilisées dynamiquement par le framework Angular.
  - Connexion du module Studio au ResizeObserver global pour forcer l'adaptation et la reconstruction des checkboxes du Studio dès qu'un franchissement de seuil responsive est détecté.
  - Résolution des alertes i18n répétitives de console en ajoutant la clé de traduction `selectButton` dans les 7 locales du projet.

## [0.7.1] — 2026-07-19

### Corrigé
- ⚙️ **Popup de paramètres** : Correction de la fermeture intempestive lors du clic sur un interrupteur ou un label sous Firefox macOS (garde de focus ignorée sur body/html).

## [0.7.0] — 2026-07-19

### Ajouté
- 🏷️ **Badges visuels de sources** :
  - **Icônes SVG dédiées** : Ajout de badges à côté du titre de chaque source dans la liste pour identifier son type d'import (🔄 Google Drive, 🌐 Lien Web/YouTube, ▢ Upload Local).
  - **Cache intelligent & résilient** : Stockage local en mémoire `titre -> type` hydraté automatiquement via l'appel RPC `getNotebookSources` (`rLM1Ne`) au démarrage du carnet.
  - **Paramétrage utilisateur** : Intégration d'un toggle d'activation dédié `feature_badges` dans le panneau de préférences de l'extension, supportant les 7 langues de l'extension.
  - **Correction de positionnement** : Résolution du bug de décalage en insérant le badge précisément après l'icône de gauche dans le flux du flexbox, éliminant les badges absolus flottants.
  - **Correction de timing** : Résolution du problème d'asynchronisme au chargement initial via un retry automatique debouncé avec backoff (jusqu'à 5 tentatives) pour injecter les badges dès que les titres DOM sont hydratés.


## [0.6.5] — 2026-07-19

### Optimisé & Corrigé
- 📱 **Layout responsive mobile** :
  - **Détection de layout réactive (JS)** : Exposition de `detectDesktopLayout()` sur `window.MM` pour forcer l'usage du `.mm-sticky-header` en mode mobile dans `search.js`, `merge.js` et `export.js` (contourne le fait que le panel-header natif de Google reste présent dans le DOM).
  - **Repositionnement vertical & Centrage** : Passage de l'en-tête collant mobile en disposition verticale (`flex-direction: column`) pour séparer la recherche des actions. Les boutons d'action en lot sont recentrés en bas pour un look "barre d'outils mobile" symétrique et évolutif.
  - **Ergonomie tactile & Visibilité des icônes** : Agrandissement des cibles à 40px et des icônes SVG à 20px. Désactivation des dimensions de boutons fixes (passage à `width: auto`) et ajout d'un `flex-shrink: 0` pour empêcher le flexbox d'écraser les icônes SVG à 0px lorsque le badge numérique est affiché.

## [0.6.4] — 2026-07-19

### Optimisé & Corrigé
- 🔍 **Dédoublonnage autonome par Jaccard** :
  - **Passe 2 autonome** : Refactoring de la détection de doublons de contenu en scannant toutes les sources du carnet de manière séquentielle, indépendamment de la similarité des titres (évite les faux négatifs si une source est renommée).
  - **Comparaison par Jaccard** : Remplacement du hash SHA-256 (trop strict face aux variations de formatage des différents pipelines d'import Drive, URL ou PDF local) par une comparaison Jaccard sur les ensembles de mots significatifs (> 3 lettres, seuil ≥ 0.6).
  - **Parsing RPC robuste** : Correction de la détection des sources du carnet (méthode `rLM1Ne`) pour gérer les structures de tableaux imbriqués et les identifiants wrappés retournés par l'API interne de NotebookLM.
  - **Indicateur de progression** : Ajout d'une animation spinner (rotation CSS de l'icône) sur le bouton de recherche de doublons pendant le scan de contenu.

## [0.6.3] — 2026-07-19

### Ajouté
- ⌨️ **Raccourcis clavier globaux** : Implémentation de `shortcuts.js` pour gérer `Cmd/Ctrl+Shift+F` (focus recherche sources), `Cmd/Ctrl+Shift+E` (focus saisie chat), et `Option/Alt+Shift+F` (focus recherche Studio) avec capture globale anticipée et contrôle de toggle.
- 🧹 **Améliorations de la recherche de sources** :
  - **Bouton de réinitialisation croix (×)** : Ajout d'une croix de reset avec apparition et disparition fluide en absolute dans la pilule de recherche.
  - **Filtre de détection de doublons au clic** : Implémentation d'une détection locale par similarité de titre (coefficient de Sørensen-Dice ≥ 0.8) complétée par une détection réseau asynchrone par checksum SHA-256 (via Web Crypto API) sur le contenu des candidats.
  - **Mise en valeur graphique** : Encadrement visuel de couleur et badges de pourcentage de similarité sur les sources identifiées comme doublons.

## [0.6.2] — 2026-07-18

### Optimisé & Corrigé
- ♿ **Accessibilité WCAG 2.1 AA** :
  - **Ajustement de contrastes** : Renforcement du bleu primaire (`--mm-primary` à HSL 50% de luminosité en mode clair) pour atteindre un ratio de 4.5:1. Remplacement de la couleur de survol rouge de suppression en mode sombre par la variable dynamique `--mm-error-light` pour respecter le ratio de 3:1.
  - **Gestion du Focus** : Focalisation automatique sur le premier commutateur lors de l'ouverture du popover de réglages. Sauvegarde et restauration automatique du focus clavier sur l'élément déclencheur à la fermeture des boîtes de dialogue de confirmation et de choix de format.
  - **Sémantique & ARIA** : Remplacement des double-labels implicites des toggles par un span neutre. Ajout d'attributs `aria-hidden="true"` sur toutes les icônes SVG décoratives de boutons et d'un attribut `aria-label` identique au titre sur tous les boutons iconiques.
  - **Recherche vocalisée** : Ajout du rôle `status` sur le message d'absence de résultats dans la barre de recherche.
- 🧹 **Robustesse & Performance** :
  - **Résolution de fuites mémoire** : Annulation systématique des timers `setTimeout` orphelins (dans `delete.js`, `export.js` et `panel-observer.js` pour les transitions d'onglets) lors du nettoyage ou du changement de préférences utilisateur.
  - **Résolution de fuite DOM** : Centralisation du retrait du DOM (`dialog.remove()`) dans l'événement natif `close` du composant `<dialog>` dans `merge.js`, nettoyant proprement le body après chaque fusion.
  - **Sécurisation de l'Orchestrateur** : Encapsulation des fonctions de nettoyage des modules dans des try/catch avec validation d'existence pour empêcher qu'un module non instancié ne bloque le nettoyage général.
  - **Prévention de condition de course** : Interruption immédiate du processus d'exportation par lot en cas de changement de carnet ou d'URL détecté pendant le téléchargement des sources.
- 🎨 **Design UI/UX Premium** :
  - **Look Glassmorphism** : Application de flous de fond accrus à `20px`, d'ombres complexes à diffusion multiple (`--mm-shadow-3`), et d'une bordure fine semi-transparente pour simuler la réfraction physique du verre (Rim Lighting) sur le bouton de réglage et les modales.
  - **Animations fluides** : Utilisation d'une courbe de transition cinématique Ease-Out Expo (`cubic-bezier(0.16, 1, 0.3, 1)`) et micro-mises à l'échelle au survol (`scale(1.02)`) et clic (`scale(0.98)`) sur les boutons.
  - **Unification thématique** : Intégration de la modale de fusion à la classe générique `.mm-dialog` et remplacement des couleurs codées en dur par des variables HSL pour une adaptation parfaite au mode clair.

## [0.6.0] — 2026-07-18

### Ajouté
- 🎨 **Identité Visuelle - Nouveau Logo** : Intégration du tout nouveau logo officiel du projet représentant l'essence de la boîte à outils de productivité (icônes de recherche, fusion, export, suppression et chat) intégré sous le format standardisé PNG (dimensions 16, 32, 48, 128) en remplacement de l'ancienne icône SVG.

## [0.5.9] — 2026-07-18

### Ajouté
- 🤖 **Transition vers Gemini Notebook** : Prise en charge du renommage officiel de NotebookLM en Gemini Notebook (mises à jour des métadonnées, documentations, et clés i18n sans changer les directives réseau d'origine).
- 🔒 **Garde-fou anti-leak de compilation (`build.sh`)** : Interruption automatique du build en cas de détection de variables de débogage (`DEBUG = true`) dans le code source de production.
- ♿ **Indicateur de focus clavier universel** : Ajout d'une règle `:focus-visible` contrastée sur l'ensemble des boutons injectés pour améliorer la navigation au clavier.
- 🎨 **Glassmorphism Premium** : Application d'un effet visuel de dépolissage de verre cristallin (`backdrop-filter: blur(16px) saturate(190%)`) sur les popovers et boîtes de dialogue modales.
- 🎨 **Micro-animations tactiles** : Transitions de survol (`hover` avec translation) et de clic (`active` avec compression à 97%) sur tous les boutons pour un rendu premium et réactif.

### Corrigé
- ⚡ **Performance & CPU - Suppression Définitive Surécoute** : Remplacement des event listeners `click` et `change` génériques sur le panneau sources par un MutationObserver d'attributs ciblé sur les checkboxes Angular Material (`class` et `aria-checked`), éliminant 100% de la charge CPU inutile au survol ou au défilement.
- 🛠️ **Décompte Checkboxes & Affichage Initial** : Résolution de la race condition d'Angular ; les boutons Export et Fusion par lot s'affichent instantanément au démarrage avec le bon compte de sources et ne souffrent plus d'oscillations de valeurs au clic.
- 🛠️ **Ergonomie - Repli de la Barre de Recherche** : Masquage automatique (`display: none`) de la barre de recherche MM si la largeur du panneau sources descend sous 120px, évitant les débordements visuels inesthétiques.
- 📱 **Mode Mobile - Restauration Injection Post-Onglets** : Ajout d'un écouteur explicite de clics sur les onglets mobiles (`[role="tab"]`) pour forcer le rafraîchissement des injections et le recalcul des boutons batch 300ms après transition, résolvant la régression mobile.
- 🔒 **Sécurité - Dialogues bloquants (Règle 14)** : Élimination complète de `window.alert()` et `confirm()` au profit de modales non bloquantes personnalisées (`showConfirmDialog`, `showAlertDialog`).
- 🛠️ **Robustesse - Protection Anti-Processus Fantôme** : Ajout d'un témoin d'annulation (`isCancelled`) écoutant la fermeture du dialogue de progression lors de la fusion de sources, coupant immédiatement le thread RPC.
- ♿ **Accessibilité WCAG 2.1 AA du popover de réglages** : Gestion complète de la fermeture au clavier (touche *Échap* et *focusout*) et ajouts des attributs sémantiques ARIA (`role="dialog"`, `aria-haspopup`, `aria-expanded`).
- ♿ **Contrastes conformes en mode sombre** : Ajustement des couleurs de coloration syntaxique pour les commentaires et mots-clés de code sur fond sombre.
- 🧹 **Nettoyage de code mort** : Retrait des variables d'observations MutationObserver inutilisées dans les modules fonctionnels.

## [0.5.8] — 2026-07-16


### Ajouté
- 📱 **Support responsive (desktop ↔ mobile)** : Ajout d'un `ResizeObserver` dans `panel-observer.js` pour détecter le basculement de layout de NotebookLM (3 colonnes desktop ↔ onglets mobile) et forcer un cycle complet de réinjection des composants MM. Inclut un double dispatch retardé comme filet de sécurité pour les hydratations Angular tardives.
- 🧩 **Module centralisé `source-helpers.js`** : Création d'un nouveau module partagé regroupant les 5 fonctions de détection DOM dupliquées entre `export.js` et `merge.js` (`findSourcesListContainer`, `findSelectAllRow`, `getCheckedSourceCheckboxes`, `findSourceContainerByTitle`, `findSourceCardFromCheckbox`).

### Optimisé
- ⚡ **Remplacement de `findElementsInShadows` par `querySelectorAll` natif** : Tous les appels récursifs de traversée Shadow DOM dans `export.js`, `merge.js` et `syntax.js` ont été remplacés par des sélecteurs CSS natifs du navigateur. Gain de performance estimé de 10-50x par scan DOM, car Angular NotebookLM utilise l'émulation CSS (pas de véritable Shadow DOM).
- ⚡ **Debounce de `onPanelInteraction`** : Remplacement du `setTimeout(100ms)` naïf par un `debounce(150ms)` qui regroupe les rafales de clics et d'événements `change` lors d'un "Tout sélectionner".
- 🧹 **Suppression du code dupliqué** : Retrait de ~190 lignes de code dupliqué entre `export.js` et `merge.js`, remplacées par les fonctions centralisées de `source-helpers.js`.
- 🧹 **Nettoyage des logs de diagnostic** : Les `console.log` récurrents de mise à jour d'état dans `export.js` et `merge.js` ont été convertis en `console.debug` (invisibles par défaut). Le bloc de scan de diagnostic dans `merge.js` (scan complet des checkboxes uniquement pour loguage) a été supprimé.
- 🧹 **Suppression de la copie locale de `findElementsInShadows`** dans `syntax.js` (redondante avec `utils.js`).

## [0.5.7] — 2026-07-16

### Corrigé
- ⚡ **Performance de l'export/fusion par lot** : Optimisation critique de la fonction `getCheckedSourceCheckboxes()` en mettant en cache la recherche du bouton global "Tout sélectionner". Cela évite d'exécuter des scans récursifs profonds du Shadow DOM pour chacune des checkboxes candidates (division par 132x du temps de calcul DOM), rendant l'apparition des boutons instantanée.

## [0.5.6] — 2026-07-16

### Corrigé
- 🗑️ **Chargement des actions individuelles** : Résolution du bug d'affichage intermittent des boutons de suppression (poubelle) et d'export dans la vue de document. L'injection s'effectue désormais de manière synchrone avec l'hydratation asynchrone d'Angular en s'intégrant au dispatcher global de mutations profonds combiné à des retries locaux programmés (100ms / 300ms).

## [0.5.5] — 2026-07-16

### Ajouté
- 🤝 **Crédits dans le README** : Attribution et remerciements officiels ajoutés au projet open-source `notebooklm-py` de teng-lin pour l'ingénierie inverse de l'API.

### Sécurisé
- 🔒 **Confidentialité accrue** : Retrait définitif d'AGENTS.md du suivi de version Git et purge complète de tout son historique de commits sur le dépôt public GitHub pour éviter les fuites de consignes internes. Ajout systématique du fichier dans le `.gitignore`.

## [0.5.4] — 2026-07-16

### Corrigé
- 🔴 **Robustesse Réseau (B1 + B2)** : Intégration d'un timeout de 30 secondes et d'un retry exponentiel adaptatif (3 tentatives avec gestion de `Retry-After` sur erreur 429) dans le client RPC `rpcclient.js`.
- 🔴 **Fuite mémoire CSRF (B3)** : Optimisation de `getCsrfToken()` par mise en cache et suppression complète de l'analyse globale de `document.documentElement.innerHTML`.
- 🔴 **Accessibilité WCAG 2.3.3 (B4)** : Ajout du support de `@media (prefers-reduced-motion: reduce)` pour toutes les animations de modale et transitions.
- 🔴 **Accessibilité WCAG 2.1.2 & 4.1.2 (B5 + B6)** : Migration complète des boîtes de dialogue et du dialogue de fusion vers la balise HTML5 native `<dialog>` avec gestion native du focus trap, closing Escape automatique, rôle ARIA et attributs `aria-modal`/`aria-labelledby`.
- ⚡ **Optimisation des performances globales** : Centralisation de tous les MutationObservers sur `document.body` au sein d'un unique coordinateur dans `panel-observer.js` et remplacement du suivi des attributs de checkboxes par de la délégation d'événements de clic (CPU libéré en tâche de fond).
- ⚡ **Ciblage de la coloration** : Limitation du balayage de coloration syntaxique des codes source au seul conteneur du chat pour éliminer les analyses DOM globales.
- 🔁 **Ergonomie de fusion** : Retrait du rechargement de page automatique à la fin du processus de fusion de sources, évitant de couper la discussion de chat en cours de rédaction.

## [0.5.3] — 2026-07-16

### Corrigé
- 💬 **Restauration de l'export de discussion (chat)** : Correction d'un bug syntaxique silencieux dans `chatexport.js`. Une accolade de fermeture résiduelle `}, 300)` issue d'une précédente refactorisation du `debounce` global court-circuitait la déclaration de la fonction `tryInjectButton()`, la rendant inopérante sans lever d'erreur visible. Suppression du résidu et conversion en fonction pure (`function` declaration).
- 🔁 **Observer chatExport stabilisé** : Remplacement du `debounce` global par un timer local (`clearTimeout/setTimeout`) dans le callback du `MutationObserver` pour éviter les conflits d'état entre les cycles d'initialisation/nettoyage. Ajout de tentatives différées (500ms, 1500ms) au lancement pour absorber les délais de rendu SPA de NotebookLM.
- 🎯 **Ciblage exclusif du panneau Discussion** : `findChatPanelHeader()` utilise désormais une approche ascendante depuis le `<textarea>` du chat (garantissant le bon conteneur) combinée à une exclusion stricte de `.source-panel` et `.left-sidebar`, empêchant définitivement l'injection erronée dans le panneau des Sources.

## [0.5.2] — 2026-07-16

### Corrigé
- 🎛️ **Résilience des clés de paramètres** : Correction de l'inversion et de l'inactivité des options de configuration de l'extension. La fonction `isFeatureEnabled` dans `orchestrator.js` accepte désormais de manière transparente les clés courtes (ex: `'export'`) et longues (ex: `'feature_export'`) pour la lecture du stockage.
- 📦 **Régression de disparition des boutons d'export et fusion** : Correction de la fonction `findSelectAllRow()` dans `export.js` et `merge.js`. Elle ignore désormais les grands conteneurs de listes parents pour ne cibler que la ligne Tout Sélectionner, évitant de filtrer à tort toutes les checkboxes de sources et restaurant l'affichage immédiat des boutons d'export/fusion par lot.

## [0.5.1] — 2026-07-16

### Corrigé
- 📊 **Décompte des sources sélectionnées** : Correction de l'écart de 1 unité lors de la sélection globale ("Tout sélectionner") dans les modules de fusion (`merge.js`) et d'export (`export.js`). La checkbox globale de Google est désormais exclue sémantiquement en identifiant dynamiquement sa ligne conteneure via son contenu textuel, indifféremment de l'obfuscation de Google.
- ⚙️ **Commutateurs de paramètres fonctionnels** : Résolution du comportement "purement décoratif" du panneau de configuration. Exposition de la fonction `isFeatureEnabled` sur le namespace `window.MM` et couplage de cette dernière dans `panel-observer.js`, `search.js`, `syntax.js` et `chatexport.js`. L'activation ou désactivation de chaque commutateur prend désormais effet instantanément sans conflit et sans injection orpheline de boutons.

## [0.5.0] — 2026-07-16

### Ajouté
- 🔌 **Intégration RPC direct pour la capture** : Migration de l'extraction de texte de l'approche DOM fragile vers le RPC direct `getSourceContent` (`hizoJc`) pour la fusion et les exports par lot.
- 📌 **Création de note en arrière-plan** : Ajout de la création et de la mutation de notes utilisateurs en 2 étapes via RPC direct (`CYK0Xb` + `cYAfTb`), évitant l'ouverture de l'éditeur riche de la note à l'écran.

### Corrigé
- 📑 **Exportation de fichiers complets (Zéro vide)** : Correction de l'extraction de texte dans `rpcclient.js` en ciblant spécifiquement l'index `result[3][0]` de la réponse RPC (texte brut indexé par Google), résolvant définitivement les exports vides ou contenant uniquement des URLs Google Drive Viewer.
- 🔀 **Cycle de vie SPA et boutons persistants** : Refonte de `panel-observer.js` avec un observateur global sur `document.body` pour réattacher dynamiquement le MutationObserver sur les nouvelles instances de `section.source-panel` recréées par Angular. Les boutons d'export/fusion par lot s'affichent instantanément à l'ouverture d'un carnet de notes sans F5.
- 🔍 **Barre de recherche fixe** : Positionnement de la barre de recherche après le header statique de `sourcePanel` pour la fixer en haut du panneau et empêcher qu'elle ne disparaisse avec le défilement vertical.
- 🔄 **Actualisation de la fusion** : Rechargement automatique doux de la page 1,5s après la fin d'une fusion pour faire apparaître instantanément la source fusionnée dans le panneau de sources de l'utilisateur.

## [0.4.2] — 2026-07-15

### Corrigé
- 🔍 **Barre de recherche** : La barre disparaissait lors du défilement de la liste. Elle est maintenant injectée dans le `panel-header` (zone fixe, hors de la liste scrollable), ce qui la maintient toujours visible quelle que soit la position de défilement.
- ⚡ **Export par lot (vitesse)** : Remplacement du délai fixe de 800ms par une détection dynamique du changement de titre dans le `source-viewer`. Le temps d'export est désormais adaptatif (typiquement 80–300ms par source au lieu de 800ms).
- 🔀 **Export par lot (redirection)** : Après l'export, le `source-viewer` est maintenant fermé automatiquement pour éviter la redirection inexpliquée vers la dernière source exportée.
- 📦 **Export 1 source** : Si une seule source est cochée, l'export se fait directement en Markdown sans passer par la modale de confirmation ni générer un ZIP superflu.
- 📑 **Fusion de sources** : Correction d'une condition de course — le viewer de la source précédente était encore présent lors du chargement de la suivante, ce qui aboutissait à extraire toujours le même contenu. On attend maintenant que le titre du viewer change avant d'extraire.
- 📝 **Export conversation** : La note créée dans le Studio ne s'ouvre plus automatiquement après la sauvegarde.

## [0.4.1] — 2026-07-08

### Corrigé
- 📑 **Fusion de sources** : Correction du sélecteur du panneau de gauche (singulier vs pluriel) empêchant l'affichage du bouton de fusion.

## [0.4.0] — 2026-07-08

### Ajouté
- 📑 **Fusion intelligente des sources** (`merge.js`) :
  - Sélection multiple de sources dans la liste latérale et bouton "Fusionner" dynamique.
  - Modale de configuration moderne et premium pour saisir le titre et choisir le format (Markdown ou PDF).
  - Extracteur séquentiel DOM robuste avec boucle d'attente asynchrone et nettoyage des résidus visuels.
  - Importation automatique en tant que nouvelle source via RPC (Markdown via `addTextSource`, PDF via `uploadBlob`).
- 📌 **Export du chat IA** (`chatexport.js`) :
  - Bouton unique "Exporter toute la conversation" injecté élégamment dans la barre d'en-tête du panneau Discussion.
  - Déduplication robuste des messages en naviguant à travers le Shadow DOM.
  - Détection fiable des rôles AI et Utilisateur via les éléments de retour interactifs de l'IA.
  - Création de véritables notes dans le Studio via l'injection DOM HTML pour conserver la mise en page aérée et les sauts de ligne.

## [0.3.0] — 2026-07-07

### Ajouté
- 🔌 **Client RPC NotebookLM** (`rpcclient.js`) :
  - Client RPC batchexecute robuste pour communiquer directement avec les APIs internes de Google.
  - Décodeur résilient basé sur le format chunked officiel et la protection anti-XSSI.
  - Extraction transparente du token CSRF `SNlM0e` dans le DOM actif.
- 🗑️ **Suppression en arrière-plan intégrée** (`delete.js`) :
  - Extraction de l'ID de source résiliente (regex de recherche UUID et format `s:...`).
  - Suppression de source en un clic avec confirmation utilisateur, sans ouverture de menu de simulation.
  - Retrait dynamique et animé (fondu CSS) de la source supprimée dans la liste.
  - Fallback vers la modale native en cas d'erreur réseau ou d'expiration de session.

## [0.2.1] — 2026-07-07

### Changé / Corrigé (Hotfix AMO)
- Incrément de version de 0.2.0 à 0.2.1 en raison d'une collision de version sur le store AMO (la v0.2.0 étant déjà déclarée).

### Ajouté
- 🔍 **Recherche globale fonctionnelle** :
  - Filtrage dynamique et en direct des sources basé sur la détection sémantique des checkboxes.
  - Fixation permanente (Sticky Header) de toute la zone supérieure (bouton ajouter, recherche web, sélection globale, barre MM) pendant le scroll.
  - Design épuré, transparent et totalement intégré.
- 🎨 **Coloration syntaxique active** :
  - Détection récursive traversant les Shadow DOM pour cibler les réponses IA de Google.
  - Parseur Regex et DOM 100% CSP-compliant sans `innerHTML` (DocumentFragment).
  - Bandeau avec indication du langage et bouton de copie rapide (avec retour visuel de succès).
- 🗑️ **Bouton de suppression directe de source** :
  - Intégration d'un bouton corbeille dans le `.panel-header` du panneau de lecture de source.
  - Déclenchement du dialogue de confirmation natif de Google pour une suppression sécurisée.
- 📤 **Export de sources individuelles** :
  - Bouton d'export dans le `.panel-header` du panneau de lecture, à côté du bouton de suppression.
  - Export au format **Markdown** (`.md`) avec nom de fichier propre (sans double extension).
  - Export au format **PDF** via jsPDF, avec gestion des sauts de page et titre embarqué.
  - Correction de la résolution jsPDF dans le sandbox XPCOM Firefox (`globalThis` → `self` → `window`).
- ⚡ **Panel Observer centralisé** (`panel-observer.js`) :
  - Observation unique sur `section.source-panel` pour l'injection et le nettoyage des boutons MM.
  - Nettoyage automatique des boutons injectés à la fermeture du panneau (pas de boutons orphelins).

### Corrigé
- **Double extension de fichier** : les sources nommées `fichier.pdf` dans NotebookLM ne produisent plus `fichier.pdf.md` mais `fichier.md` (fonction `stripSourceExtension`).
- **Warning AMO** : suppression de `JSZip` (usage de `Function` constructor). Le format ZIP est désormais généré en pur JS natif (format STORE, sans compression, sans `eval`).
- **Export PDF muet** : la méthode `doc.save()` étant bloquée par Firefox en content script, passage à `doc.output('blob')` + lien `<a>` temporaire.

## [0.1.0] — 2026-07-06

### Ajouté
- 🏗️ **Squelette de l'architecture** : Content script avec orchestrateur résilient par MutationObserver.
- 🌍 **Internationalisation (i18n)** : Support complet de 7 langues (EN, FR, ES, DE, PT, JA, VI) avec script de validation.
- ⚙️ **Panneau de configuration** : Bouton fixe ⚙️ et popover Material Design 3 pour activer/désactiver les features.
