# Architecture — Magic Manager for Gemini Notebook

## Vue d'ensemble

Magic Manager est une extension Firefox (Manifest V3) de type **content-script-only**. Elle ne possède ni background script, ni service worker permanent. Toute la logique s'exexe dans le contexte de la page Gemini Notebook (anciennement NotebookLM) via des content scripts injectés sur `notebook.google.com` et `notebooklm.google.com`. 

> [!IMPORTANT]
> **Conformité Permissions Firefox MV3 (`host_permissions`)** : Les deux domaines sont obligatoirement déclarés à la fois dans `content_scripts.matches` et dans la clé racine `host_permissions` du `manifest.json`. Sous Firefox MV3, l'absence de `host_permissions` bascule les nouveaux domaines d'injection sous forme d'autorisation optionnelle ("Permissions Facultatives" dans `about:addons`), ce qui bloquerait l'injection automatique à l'installation.

## Arborescence du projet

```
magic-manager/
├── manifest.json              # Manifeste MV3 de l'extension
├── src/
│   ├── api/
│   │   └── rpcclient.js       # Client RPC pour l'API Gemini Notebook (batchexecute)
│   ├── shared/
│   │   ├── utils.js           # Fonctions utilitaires génériques
│   │   ├── icons.js           # Registre centralisé d'icônes SVG Material Symbols Outlined
│   │   ├── html-to-md.js      # Wrapper TurndownService + règles personnalisées Google [NEW]
│   │   └── export-utils.js    # Walker DOM, pipeline d'images et génération PDF [NEW]
│   ├── content/
│   │   ├── orchestrator.js    # Point d'entrée — orchestrateur des modules
│   │   ├── modules/           # Sous-modules de l'extension
│   │   │   ├── source-helpers.js # Fonctions centralisées DOM des sources
│   │   │   ├── source-badges.js  # Module de badges visuels de sources
│   │   │   ├── shortcuts.js   # Module de raccourcis clavier
│   │   │   ├── search.js      # Module de recherche globale
│   │   │   ├── merge.js       # Module de fusion intelligente
│   │   │   ├── export.js      # Module d'exports simplifiés
│   │   │   ├── delete.js      # Module de suppression en ligne
│   │   │   ├── batch-delete.js # Module de suppression par lot de sources
│   │   │   ├── studio-delete.js # Module de suppression par lot du Studio
│   │   │   ├── studio-search.js # Module de recherche et filtrage du Studio
│   │   │   ├── note-copy.js   # Module de copie rapide sans sources
│   │   │   ├── studio-pdf.js  # Module d'export PDF propre & LaTeX (Notes & Rapports)
│   │   │   ├── transfer.js    # Module de copie inter-carnets de sources [NEW]
│   │   │   ├── syntax.js      # Module de coloration syntaxique
│   │   │   ├── chatexport.js  # Module d'export du chat
│   │   │   └── chat-quote.js  # Module de citation synthétique dans le chat (Quote-to-Prompt) [NEW]
│   │   └── ui/                # Composants d'interface partagés
│   │       ├── dialogs.js     # Boîtes de dialogue Material Design 3
│   │       └── settings.js    # Panneau de réglages utilisateur
│   └── styles/
│       └── magic-manager.css  # Styles injectés dans la page Gemini Notebook
├── _locales/
│   ├── en/messages.json       # Locale par défaut (anglais)
│   ├── fr/messages.json       # Français
│   ├── es/messages.json       # Espagnol
│   ├── de/messages.json       # Allemand
│   ├── pt/messages.json       # Portugais brésilien
│   ├── ja/messages.json       # Japonais
│   └── vi/messages.json       # Vietnamien
├── icons/
│   ├── icon.svg               # Icône vectorielle (SVG standardisé)
├── tools/
│   └── check-i18n.js          # Vérification de couverture i18n
├── README.md
├── ARCHITECTURE.md
├── CHANGELOG.md
├── AGENTS.md
├── spec.md
├── LICENSE
└── .gitignore
```

## Flux de données

```mermaid
graph TD
    A["Gemini Notebook charge"] -->|"content_scripts"| B["orchestrator.js"]
    B --> C["Verification parametres"]
    B --> K2["shortcuts.js"]
    C -->|"browser.storage.local"| D["Chargement preferences"]
    D --> E["Initialisation modules actifs"]
    E --> F["search.js"]
    E --> G["merge.js"]
    E --> H["export.js"]
    E --> I["delete.js"]
    E --> I2["batch-delete.js"]
    E --> I3["studio-delete.js"]
    E --> I4["studio-search.js"]
    E --> J["syntax.js"]
    E --> K["chatexport.js"]
    L["Bouton parametres in-page"] -->|"browser.storage.local"| D
```

## Système i18n

L'extension utilise le système natif `browser.i18n.getMessage()` de WebExtension :
- **Locale par défaut** : `en` (définie dans `manifest.json` via `default_locale`)
- **7 locales supportées** : en, fr, es, de, pt, ja, vi
- **Clés normalisées** : camelCase, sans préfixe de module
- **Vérification** : `node tools/check-i18n.js` valide la couverture de toutes les locales cibles

## Paramétrage

Chaque fonctionnalité peut être activée/désactivée individuellement via le micro-menu de paramètres (⚙️) injecté directement dans la page en bas à gauche de la liste des sources. Les préférences sont stockées dans `browser.storage.local` avec les clés suivantes :

| Clé | Type | Défaut | Description |
|---|---|---|---|
| `feature_shortcuts` | `boolean` | `true` | Raccourcis clavier |
| `feature_search` | `boolean` | `true` | Recherche globale |
| `feature_badges` | `boolean` | `true` | Badges visuels de sources |
| `feature_merge` | `boolean` | `true` | Fusion intelligente |
| `feature_export` | `boolean` | `true` | Exports simplifiés |
| `feature_delete` | `boolean` | `true` | Suppression en ligne |
| `feature_batchDelete` | `boolean` | `true` | Suppression par lot (sources + Studio) |
| `feature_studioSearch` | `boolean` | `true` | Recherche et filtrage du Studio |
| `feature_syntax` | `boolean` | `true` | Coloration syntaxique |
| `feature_chatExport` | `boolean` | `true` | Export du chat |
| `feature_chatQuote` | `boolean` | `true` | Citation rapide de réponses dans le chat (Quote-to-Prompt) |
| `feature_transfer` | `boolean` | `true` | Copie de sources inter-carnets |
| `feature_noteCopy` | `boolean` | `true` | Copie rapide de notes sans sources |
| `feature_studioPdf` | `boolean` | `true` | Export PDF propre des Notes et Rapports (LaTeX préservé) |

## Couche de transport RPC

L'extension s'affranchit des simulations d'interactions DOM (fragiles et sources d'effets visuels secondaires) pour les opérations lourdes en exploitant directement l'API interne `batchexecute` de Gemini Notebook (anciennement NotebookLM) :
- **Résilience réseau (v0.5.4)** : Intégration d'un timeout de 30 secondes (via `AbortController`) et d'un retry exponentiel adaptatif (3 tentatives, gestion de `Retry-After`) sur toutes les requêtes RPC.
- **GET_SOURCE (`hizoJc`)** : Permet de récupérer le texte brut indexé d'une source à l'index `[3][0]` (ou l'HTML de rendu à `[4][1]`), sans charger le document dans le visualiseur DOM de la page.
- **CREATE_NOTE (`CYK0Xb`) / UPDATE_NOTE (`cYAfTb`)** : Création séquentielle robuste en tâche de fond pour exporter les conversations de chat en notes sans focus automatique de l'interface Google.
- **DELETE_SOURCE (`tGMBJ`) / ADD_SOURCE (`izAoDd`)** : Appels directs utilisant des structures de tableaux doublement et triplement enveloppées pour des mutations réseau résilientes.
- **DELETE_NOTE (`AH0mwd`) / DELETE_ARTIFACT (`V5N4be`)** : Appels directs pour la suppression d'éléments du Studio.
- **Gestion des retours de mutation null (`RPC_ALLOW_NULL_RESULT`, v1.28.6)** : Les méthodes de suppression et de mutation de Google (`tGMBJ`, `AH0mwd`, `V5N4be`, `WWINqb`, `GyzE7e`, `J7Gthc`, `FLmJqe`, `rc3d8d`, `b7Wfje`) renvoient légitimement `[["wrb.fr", rpcId, null, ...]]` en cas de succès (`allow_null: true` dans les spécifications golden de NotebookLM). Le client RPC accepte formellement ces retours sans lever de fausse exception `RpcApiChangedError`.
- **GET_NOTES_AND_MIND_MAPS (`cFji9`) / LIST_ARTIFACTS (`gArtLc`)** : Requêtes permettant de récupérer les éléments du Studio en tâche de fond afin d'effectuer le mapping titre ↔ ID requis pour la suppression batch.
- **Infrastructure batch multi-RPC (`sendBatchMultiple`)** : Encapsule plusieurs requêtes RPC différentes dans un seul POST réseau `batchexecute` en empilant les tuples de requêtes dans le tableau externe de l'enveloppe `f.req`. Depuis la version 0.26.0, le dépouillement des réponses `wrb.fr` est réalisé par indexation positionnelle par `rpcId` (`resultsByRpcId` + `consumedIndex`), garantissant une association 1:1 exacte entre chaque sous-requête et sa réponse serveur, même lorsque toutes les sous-requêtes partagent le même `rpcId` (ex: suppression de $N$ sources via `tGMBJ`). En cas d'échec global du batch, un fallback séquentiel avec rate limiting (300ms entre les requêtes) est automatiquement exécuté.

## Composants d'interface (Modales & Dialogues)

Depuis la version 0.5.4, toutes les boîtes de dialogue et la modale de fusion utilisent l'élément HTML5 natif `<dialog>`. Cela garantit :
- Un comportement standardisé de la modale via `.showModal()`.
- Une gestion native et sécurisée du Focus Trap (le focus clavier reste piégé dans le dialogue).
- Une fermeture automatique et cohérente via la touche `Escape` (via l'événement `cancel` intercepté).
- Une conformité totale avec les critères WCAG 2.1 AA pour l'accessibilité des modales (rôles et états ARIA intégrés).
- **Protection Anti-Processus Fantôme (v0.5.9)** : Afin d'éviter qu'un traitement asynchrone (comme la fusion de sources) ne continue à s'exécuter en tâche de fond après la fermeture ou l'annulation de la modale par l'utilisateur, un témoin d'annulation (`isCancelled`) est lié à l'événement `close` du dialogue et interrompt immédiatement le traitement réseau et la création de sources.

## Cycle d'observation, Performance et Mode Mobile (Coordinateur)

Pour garantir une expérience utilisateur fluide sur la SPA Gemini Notebook sans pénaliser les performances :
- **Observer Centralisé (v0.5.9)** : Au lieu d'avoir plusieurs MutationObservers concurrents scrutant `document.body` en continu, un unique observateur global dans `panel-observer.js` centralise la surveillance du DOM. Avec un debounce de 250ms, il coordonne et distribue les injections pour la barre de recherche, l'export de chat, et la coloration syntaxique. Pour optimiser l'usage du processeur (CPU) lors du streaming de réponses IA, l'observation est restreinte à la racine de l'application `<app-root>` (avec repli sur `document.body`).
- **Observation Réactive des Checkboxes (MutationObserver d'Attributs)** : Pour éviter tout retard de décompte (race condition) et éliminer la surécoute CPU au survol ou au scroll, Magic Manager n'utilise pas de listeners click/change généraux. L'observer du panneau sources écoute les mutations d'attributs (`attributes: true` avec `attributeFilter: ['class', 'aria-checked']`) sur les checkboxes Angular Material (`mat-pseudo-checkbox`). Le recalcul du décompte ne s'effectue qu'à l'ajout/suppression de sources (`childList`) ou lors d'une mutation d'attribut sur une checkbox.
- **Verrou d'Idempotence par Compteur (v0.5.9)** : Pour éliminer toute boucle infinie d'injections réactives (cycles de mutation DOM provoquant des réinjections en cascade), les fonctions de boutons batch s'appuient sur un double verrou d'idempotence basé sur le nombre de sources cochées. Si le compte n'a pas changé et que le bouton est déjà présent dans la bonne ancre, le DOM n'est pas modifié, stoppant net les boucles de l'observateur.
- **Optimisation DOM et TreeWalker (v0.5.9)** : L'utilisation de traversées récursives du Shadow DOM a été entièrement abandonnée au profit de requêtes CSS `querySelectorAll` natives. Pour la coloration syntaxique (où la recherche dans les Shadow Roots est requise), l'algorithme récursif a été optimisé à l'aide d'un `TreeWalker` natif, évitant ainsi le scan répétitif `querySelectorAll('*')` sur l'ensemble de l'arbre et ramenant la complexité de O(N²) à O(N) sur les longs fils de discussion.
- **Gestion Stricte du Cycle de Vie (v0.5.9)** : Afin d'éviter les fuites de ressources et les injections fantômes de boutons, tous les timers d'initialisation (`setTimeout`) lancés par les modules lors de leur activation sont systématiquement référencés et annulés (`clearTimeout`) lors de leur arrêt (`cleanup`). Les styles CSS des modales de fusion ont également été migrés de l'injection dynamique JS à un chargement CSS statique via le manifeste de l'extension.
- **ResizeObserver, En-tête mobile & Clics Onglets** : Un `ResizeObserver` écoute en permanence le redimensionnement du document. Si la visibilité réelle des panneaux sources et chat (mesurée par `offsetParent`) indique un basculement de layout (passage en mode onglets), Magic Manager bascule ses injections :
  - **En-tête Mobile Collant & State Machine (v1.28.7)** : Création d'une barre fixe `.mm-sticky-header` en haut de la liste de sources, regroupant à gauche la barre de recherche (`.mm-sticky-header-search`) et à droite les boutons batch (`.mm-sticky-header-actions`), empêchant leur défilement ou disparition au scroll.
    - *Anti-bandeau parasite en mode lecture* : Masquage forcé en CSS via `section.source-panel:has(source-viewer) .mm-sticky-header { display: none !important; }` doublé d'un masquage JS synchrone dans `onPanelMutation`.
    - *Réactivation synchrone* : Dès la fermeture de `source-viewer`, l'observateur rétablit l'en-tête collant et réinjecte immédiatement la barre de recherche (`checkAndInjectSearch()`), éliminant tout temps de latence.
    - *Suppression des gaps résiduels* : Neutralisation complète en CSS (`display: none !important`) pour `.mm-sticky-header-search:empty` et `:has(.mm-search-bar[style*="display: none"])`, empêchant tout espace vide au-dessus des boutons batch.
    - *Découplage de l'hydratation de la liste* : En mode mobile, l'injection dans le sticky header s'affranchit du conteneur scrollable des cartes de sources (`findSourcesListContainer()`), garantissant une disponibilité instantanée dès l'ouverture du carnet.
  - **Gestion Réactive des Onglets** : Pour capter le basculement d'onglet mobile (géré de façon interne par Angular), l'extension écoute les clics sur les onglets (`[role="tab"]`) et planifie une réinjection complète et un recalcul de l'UI (dispatch à 300ms et filet de sécurité à 550ms).
  - **Ancrage Individuel Résilient** : Si le header de section est masqué, les boutons individuels d'export et de suppression s'ancrent automatiquement sur le bouton natif de retour/fermeture (`button[mattooltip="Close source view"]`) du document ouvert.
- **Loi de Repli de la Barre de Recherche (Desktop uniquement)** : Pour éviter que la barre de recherche MM ne déborde lorsque l'utilisateur replie/minimise le panneau sources en mode bureau, l'extension mesure la largeur réelle de `section.source-panel`. Si `!isMobileLayout && width < 120px`, la barre de recherche est automatiquement masquée (`display: none`). Elle réapparaît dès que le panneau est déplié. En mode mobile, ce test est ignoré pour prévenir tout masquage accidentel pendant les transitions d'onglets.
- **Détection Dynamique de Thème en 3 Niveaux (v1.28.8)** : Le module `panel-observer.js` adapte l'UI aux thèmes sombre et clair de NotebookLM via l'attribut `data-mm-theme` sur `<html>` :
  1. *Niveau 1 — Marqueurs Natifs Google* : Inspection prioritaire de `body.dark-theme` / `body.light-theme`.
  2. *Niveau 2 — Luminance sRGB Filtrée* : En l'absence de marqueurs explicites, calcul de la luminance perçue sur les conteneurs réels en ignorant strictement les fonds transparents (`alpha === 0` sur `rgba(0, 0, 0, 0)`), éliminant tout faux positif sombre sur fond blanc.
  3. *Niveau 3 — Préférence Système* : Fallback sur `prefers-color-scheme`.
  - *Observation Réactive* : Un `MutationObserver` dédié sur `document.body` écoute les changements d'attributs `class` et `style` pour réajuster instantanément les styles à chaud lors d'un basculement de thème dans les réglages de NotebookLM.
- **Raccourcis Clavier Globaux et Captures Clavier (v0.6.3)** : Un écouteur unique d'événements `keydown` est enregistré globalement sur `document` en phase de capture (`true`) par le module `shortcuts.js`. Cela permet d'intercepter les raccourcis de productivité (`Cmd/Ctrl+Shift+F`, `Cmd/Ctrl+Shift+E`, `Option/Alt+Shift+F`) avant qu'ils ne soient consommés par NotebookLM.
- **Dédoublonnage Hybride Local et Réseau (v0.6.4)** : La recherche de doublons s'exécute au clic utilisateur en combinant deux passes indépendantes fusionnées (union) :
  1. Passe locale instantanée via le coefficient de Sørensen-Dice sur les bigrammes des titres (Dice score ≥ 0.8) pour un affichage visuel préliminaire immédiat.
  2. Passe réseau asynchrone autonome scannant toutes les sources du carnet par requêtes RPC `getSourceContent` (`hizoJc`). Le contenu est comparé par paires avec le coefficient de Jaccard sur les ensembles de mots significatifs (> 3 lettres) avec un seuil de similarité ≥ 0.6. Cette méthode élimine les faux négatifs causés par les pipelines d'importation différents (Drive, URL, PDF local) ou les titres renommés.
- **Bouton de Réinitialisation Croix (×)** : Intégration d'un bouton croix positionné en absolute dans la barre de recherche. Sa visibilité est liée dynamiquement à la présence de texte dans le champ de recherche par toggles de classe CSS.
- **Badges de type de source (v0.7.0)** : Les métadonnées de provenance (Google Drive, URL, Fichier local) sont récupérées via l'API RPC `rLM1Ne` et stockées en cache local (Map normalisée `titre -> type`). Les badges de couleur associés (🔄 Drive, 🌐 URL/YouTube, ▢ Upload Local) sont injectés dynamiquement de façon réactive dans le DOM des cartes sources. Pour faire face aux retards de rendu d'Angular (SPA) et aux asynchronismes :
  - **Invalidation sur transition SPA** : Le module détecte immédiatement les changements de Notebook ID dès l'entrée de `injectBadges()`, ce qui vide le cache local et réinitialise les compteurs lors de la navigation dynamique entre carnets.
  - **Retry progressif avec backoff** : Si la liste des sources dans le DOM est initialement vide ou si des cartes n'ont pas encore reçu de badge (titre non encore hydraté par Angular), un retry automatique est planifié avec des délais croissants (500ms, 1s, 1.5s, 2s, 3s) bornés à 5 tentatives max, qui s'auto-annule dès que toutes les cartes ont leur badge.
  - **Sentinelle d'idempotence** : Utilisation de l'attribut `data-mm-badge` sur les cartes pour éviter les multi-injections de badges lors des mutations DOM ultérieures.
- **Recherche et Filtrage du Studio (v0.9.0)** : Le module `studio-search.js` injecte une pilule de recherche rétractable dans le panneau Studio (Notes & Artéfacts) avec les mécanismes suivants :
  - **Cache RPC hybride** : Les métadonnées du Studio sont récupérées en parallèle via deux appels RPC (`cFji9` pour les notes/cartes mentales et `gArtLc` pour les artéfacts). Le résultat est unifié dans un cache local `cachedDbItems` qui associe chaque élément à son `typeCode` (1=Audio, 2=Rapport, 3=Vidéo, 4=Quiz, 5=Carte mentale, 7=Infographie, 8=Présentation, 9=Tableau, `note`=Note). Un verrou `isFetchingDbItems` empêche les appels concurrents.
  - **Détection DOM hybride** : Pour chaque carte du Studio, le type est déterminé en priorité par le cache RPC (fiabilité 100%), avec un fallback sur la détection DOM via les textes et attributs des icônes Material (`mat-icon`, `svgicon`, `data-mat-icon-name`).
  - **Filtrage par type avec popover isolé** : Un popover multi-sélection permet de filtrer par type d'artéfact. Le popover est isolé de l'interception Angular via `stopPropagation` sur les événements `click` et `mousedown` au niveau du conteneur du popover, garantissant que les checkboxes répondent correctement aux clics utilisateur malgré les handlers de la SPA sous-jacente.
  - **Sélecteur de Panneau Restreint et Masquage Hôte (v1.28.9)** : Le détecteur de panneau du Studio (`findStudioPanel`) s'appuie directement sur le parent de `.mm-studio-header-container` et exclut le sélecteur générique `[class*="studio"]` pour ne pas intercepter la barre d'onglets mobile. Lors du filtrage, le masquage (`display: none`) cible le composant hôte Angular complet (`artifact-library-note`, `artifact-library-item`), garantissant la disparition intégrale de la ligne (titre, date, icône et menu d'options `⋮`).
  - **Pilule rétractable** : La barre de recherche est automatiquement masquée lorsqu'un artéfact ou une note est ouvert en consultation (Garde 2 : détection du viewer), et lorsque le panneau Studio est replié en dessous de 120px de largeur (Garde 1.5).
- **Persistance de Sélection et Actions Batch (v0.16.7)** :
  - **Identifiant unique par UUID natif (aria-labelledby / jslog)** : Pour contrer les reconstructions de cartes DOM et gérer les doublons de titres de manière infaillible, l'extension extrait l'UUID unique natif Google de chaque carte (attribut `aria-labelledby` pour les notes, `jslog` pour les artéfacts) et l'utilise comme unique clé de sélection et de suppression.
  - **Bouton Tout Désélectionner (×)** : Introduction d'un bouton de réinitialisation rapide à côté du bouton de suppression par lot du Studio. Son clic vide instantanément l'état interne de sélection (`selectedUuids.clear()`) et décoche toutes les checkboxes actuellement visibles dans le DOM du Studio.
  - **Mapping RPC direct** : Lors du clic sur "Supprimer la sélection", les requêtes de suppression RPC (`AH0mwd` et `V5N4be`) sont générées directement à partir des UUIDs réels stockés dans le `Set`, éliminant toute comparaison approximative par titre.
  - **Parade anti-recyclage Angular** : L'extension applique un effet de fondu doux opacité 0 + visibilité cachée sur la carte supprimée. Au moment de l'injection ou de la ré-hydratation par l'observateur, si Angular a réutilisé un composant DOM pour afficher une note restante, les styles d'opacité et de visibilité de l'hôte sont réinitialisés, assurant l'auto-guérison instantanée du DOM.
- **Exportation et Fusion Riche vs Simple (v0.11.0)** :
  - **Dual-mode RPC (GET_SOURCE)** : L'extension propose désormais un double mode de récupération de contenu via le RPC `hizoJc` de l'API interne :
    - *Mode Riche* : Requête au format HTML structuré (`[3],[3]`) qui conserve la sémantique d'origine, les tableaux complexes et charge les images embarquées au format base64.
    - *Mode Simple* : Requête au format texte brut (`[2],[2]`) qui extrait uniquement les chaînes textuelles, éliminant tout contenu lourd (images) pour garantir un transfert rapide (quelques dizaines de Ko) et immunisé contre la troncature.
  - **Heuristique de détection de troncature** : Le module `export-utils.js` intègre la fonction `checkIfTruncated`. Elle analyse la taille du flux extrait (seuil d'alerte > 1.5 Mo) et la présence d'images base64. En mode HTML, elle vérifie s'il manque les balises normales de fermeture (`</html>` ou `</body>`). Si une troncature est détectée, elle déclenche une notification visuelle et invite l'utilisateur à basculer sur le mode Simple.
  - **Matching robuste** : Normalisation et suppression des extensions de fichiers lors du matching par titre dans `findSourceIdByTitle` pour éviter le saut de fichiers lors de la fusion et des exports en lot.
  - **Horodatage** : Ajout de la date et de l'heure (`YYYY-MM-DD_HHhmm`) aux noms de fichiers exportés.
  - **Sauts de page et tableaux** : Rendu ligne par ligne avec sauts de page dynamiques dans le Walker DOM pour éviter les troncatures (notamment pour les Slides Google et documents fusionnés longs). Refonte de `renderTable` pour gérer dynamiquement la hauteur de chaque ligne selon l'enveloppement du texte multi-lignes.
  - **Sanitisation anti-artéfact** : Nettoyage automatique des caractères Unicode non WinAnsi (comme les puces exotiques) pour éviter les symboles corrompus type `% Ø=P²` dans le PDF.
  - **Pipeline Turndown HTML→Markdown** : Le module `html-to-md.js` encapsule `turndown.js` et son plugin officiel GFM. Il y applique 5 règles de nettoyage personnalisées pour :
    1. Reconstruire les styles inline de NotebookLM (ex: spans obfusqués ayant des styles de graisse/italique spécifiques en CSS) en balises Markdown `**` / `*`.
    2. Nettoyer les balises `<span>` vides introduites par le traitement de texte de Google.
    3. Traiter les images et fournir un texte alternatif de secours si l'attribut `alt` est absent.
    4. Supprimer les éléments bruyants (balises script, styles, iframe, etc.) pour produire un document Markdown standard épuré.
  - **Générateur PDF et Walker DOM Récursif (jsPDF)** : Pour respecter strictement les CSP imposées par la page, la conversion HTML→PDF s'effectue via un Walker DOM récursif fait maison dans `export-utils.js` (sans dépendances comme `html2canvas` ou `autoTable`). Il dessine manuellement les éléments sur les primitives de jsPDF :
    - *Titres sémantiques* : Marges adaptées et styles pour H1 à H6.
    - *Styles inline* : Traitement inline récursif du gras, italique et code à l'aide d'un helper de contexte de police (`withFont`) garantissant la restauration de l'état de police initial sans fuites visuelles.
    - *Blocs de code* : Rendu sous forme de conteneurs rectangulaires à fond gris arrondi avec police Courier à espacement préservé.
    - *Citations (Blockquotes)* : Dessin d'une bordure verticale grise à gauche avec décalage et texte en italique.
    - *Tableaux* : Rendu tabulaire à l'aide d'un calcul de largeur de colonnes adaptatif.
  - **Pipeline d'Images Intégré** : Les images distantes (notamment hébergées sur les serveurs Google avec authentification requise comme `lh3.googleusercontent.com`) sont pré-chargées de façon asynchrone par lot. L'extension utilise un fetch avec credentials (`credentials: 'include'`) pour contourner les erreurs 403, dessine l'image sur un `OffscreenCanvas` temporaire en optimisant la mémoire (appel systématique à `imageBitmap.close()` et réduction des dimensions du canvas à zéro après usage), puis les injecte en base64 via `doc.addImage()`.

## Pack d'Icônes Material Symbols Outlined & Export PDF Studio (LaTeX) (v1.29.0)

### Registre centralisé d'icônes (`src/shared/icons.js`)
- Les boutons d'action injectés dans les lecteurs de Notes et Rapports utilisent le registre centralisé `window.MM.icons` basé sur les tracés officiels **Material Symbols Outlined** (`viewBox="0 -960 960 960"`, gabarit `20×20px`, `createElementNS`, `fill="currentColor"`), garantissant une parité visuelle 1:1 avec les icônes Google natives.
- `syncActionButtonMetrics(targetBtn, referenceBtn)` aligne dynamiquement la taille du bouton injecté sur le bouton natif adjacent (Desktop et Mobile).
- La classe unifiée `.mm-viewer-action-btn` harmonise l'alignement et la colorimétrie caméléon Material 3 (`--mat-sys-on-surface-variant`, halo clair/sombre) entre « Copier sans sources » (`note-copy.js`) et « Exporter en PDF » (`studio-pdf.js`).

### Export PDF propre des Notes & Rapports (`studio-pdf.js`)
Pour résoudre à la fois les limitations de Google Docs (absence de support LaTeX) et la troncature à 1 page du shell SPA Angular lors d'une impression directe (sur Desktop comme sur Firefox Android), `studio-pdf.js` s'appuie sur le moteur de rendu vectoriel natif Gecko :
1. **Périmètre ciblé** : Détecte uniquement les **Notes** (éditables ou lecture seule) et les **Rapports** ouverts dans le Studio (`findExportableDocument()`), en excluant strictement les autres types d'artéfacts (audio, vidéo, quiz, flashcards, cartes mentales, diaporamas, infographies, tableaux de données).
2. **Modale MD3 de choix des citations (`showStudioPdfDialog`)** : Propose de retirer (par défaut, mémorisé dans `mm_studioPdf_keepCitations`) ou de conserver les citations `[1]`, avec une micro-note annonçant clairement l'ouverture de l'aperçu multi-pages pour enregistrer en PDF ou imprimer. Dans `orchestrator.js`, `listenForPreferenceChanges()` filtre strictement sur `DEFAULT_PREFS` (`mm_feature_*`) afin qu'une sous-préférence auxiliaire ne réinitialise pas les modules pendant la préparation de l'aperçu.
3. **Nettoyage LaTeX-safe** : Clone le DOM déjà rendu par NotebookLM (`contentEl.cloneNode(true)`, zéro `innerHTML`), supprime les éléments UI parasites (*Afficher X sources*, *Bon/Mauvais rapport*, barres d'outils, boutons *Copier* des blocs de code, overlays d'extensions tierces type LanguageTool/Grammarly), convertit les commandes LaTeX orphelines laissées en brut dans les notes éditables (`\rightarrow`, `\times`, etc. via `normalizeOrphanLatexCommands`) et retire les citations uniquement hors `.katex`, `.katex-html`, `.katex-mathml`, `math`, `pre`, `code` et exposants `sup` mathématiques/scientifiques (`m²`, `10³`).
4. **Isolation `#mm-print-root` + `<style id="mm-print-style">` dynamique** : Monte le clone dans un conteneur éphémère `#mm-print-root` enfant direct de `<body>`, injecte `<style id="mm-print-style">` en fin de `<head>` (via `textContent`) pour dominer la cascade Angular Material, masque le shell SPA (`body.mm-print-active > :not(#mm-print-root)`), débloque le layout `flex`/`overflow: hidden` pour assurer la pagination A4 multi-pages intégrale sur fond papier blanc, applique les correctifs KaTeX Firefox (`.katex-mathml { display: none }`, traits de fraction `min-height: 1px`), pré-remplit le nom de fichier via `document.title`, puis nettoie au retour (`afterprint` avec tampon 150ms sur Desktop/Android + `visibilitychange` après passage réel en arrière-plan sur Firefox Android).

## Moteur de Coloration Syntaxique & Cycle de Streaming IA

Le module `syntax.js` applique la coloration syntaxique et l'enveloppement visuel (`.mm-code-block`) des blocs de code `<pre>` dans le Chat et le Studio en lecture seule.

### Interaction avec l'Architecture SPA Angular & Le Streaming IA
- **Contrainte DOM critique** : Pendant la génération d'une réponse par Gemini Notebook, le moteur de rendu d'Angular met à jour en continu les nœuds DOM `<pre>` à chaque token reçu. Toute mutation directe du DOM (telle que `replaceChild`, `insertBefore` ou l'injection de wrappers) sur un nœud `<pre>` en cours d'écriture coupe immédiatement le lien de référence d'Angular, ce qui fige la boîte de code à seulement quelques lignes (~10 lignes).
- **Sentinelle Anti-Streaming Multi-Niveaux (`isStreamingActive` - v1.28.10)** : Pour garantir un streaming 100% fluide sans risquer de régression sur Mobile (onglets) comme sur Desktop (3 colonnes) :
  1. *Recherche Globale & Multilingue du Bouton d'Interruption* : Détection du bouton Stop/Arrêter/Interrompre (`interromp`, `arrê`, `stop`, `cancel`, `halt`, `deten`, etc.) dans les conteneurs de prompt (`query-input`, `.query-box`, `.chat-input`, `form`) et dans tout le document, sans restriction restrictive à `section.chat-panel` (désolidarisée en responsive mobile).
  2. *Inspection des Icônes & Marqueurs Actifs* : Détection des icônes Material `stop` et des classes `[class*="streaming"]`, `[class*="generating"]` ou barres de progression.
  3. *Filet de Sécurité Local de Stabilisation du Tour (`hasFinalActions`)* : Dans `processPreBlock`, si le bloc `<pre>` se trouve dans un tour IA du Chat, le remplacement DOM est strictement suspendu tant que les boutons d'actions finales de la réponse (Copier la réponse, Sauvegarder dans une note, Pouce haut/bas) ne sont pas encore hydratés dans le DOM. Les notes du Studio (lecture seule) continuent d'être traitées instantanément (`chatTurn === null`).
  4. *Relance Programmée (`scheduleStreamingRetry`)* : Un timer retardé (600ms) réévalue le chat pour habiller le bloc dès la fin de génération si aucune mutation d'enfants n'a été émise à la disparition du bouton d'arrêt.
- **Portée Globalisée (`document.body`) & Gardes d'Idempotence** : Le scan de coloration s'exécute sur `document.body` afin de couvrir à la fois le panneau de Discussion et les notes du Studio affichées en mode lecture seule. Trois gardes évitent les effets secondaires :
  1. `pre.isContentEditable` / `closest('[contenteditable]')` : Exclut strictement les notes en cours d'édition dans le Studio pour préserver la saisie utilisateur.
  2. `data-mm-syntax-processed="true"` : Marque les blocs déjà traités pour empêcher tout double traitement.
  3. `pre.closest('.mm-code-block')` : Évite l'enveloppement en cascade de blocs déjà stylés.
- **Lisibilité et Retour à la ligne (`white-space: pre-wrap`)** : Pour éliminer les ascenseurs horizontaux (`scrollbars`) agaçants au pied des boîtes de code dans l'interface du chat, les blocs `.mm-code-block pre` exploitent `white-space: pre-wrap` et `word-break: break-word`, garantissant que les lignes de code longues s'adaptent naturellement à la largeur du conteneur sans déborder.

## Citation Synthétique dans le Chat (`chat-quote.js`)

Le module `chat-quote.js` injecte la pilule flottante `.mm-floating-quote-pill` (« Citer ») lors d'une sélection de texte dans une réponse IA du Chat (hors tours utilisateur, formulaires et panneaux latéraux) :
- **Positionnement adaptatif (`position: fixed` + `visualViewport`)** :
  - *Desktop (`!isTouchEnvironment()`)* : centré au-dessus de la sélection (`DESKTOP_VERTICAL_OFFSET = 8px`), avec bascule en dessous uniquement si la sélection approche du bord supérieur visible.
  - *Mobile tactile (`pointer: coarse` ou `pointerType === 'touch'`)* : placement prévisible en bas à droite sous les poignées de sélection (`TOUCH_HANDLE_OFFSET = 36px`), évitant le recouvrement par le menu contextuel système Android au-dessus de la sélection, avec clamping vertical au-dessus de la zone de saisie du prompt (`getChatPromptTop()`).
- **Cohabitation avec les overlays Angular (`z-index: 950`)** : La pilule se situe strictement sous `.cdk-overlay-container` (`1000`). `hasOpenOverlay()` masque la pilule dès qu'un menu ou dialogue (`OPEN_OVERLAY_SELECTOR`) est ouvert, et `handleDocumentMouseUp()` ignore les relâchements sur les contrôles d'UI hors-chat (onglets, en-tête, bouton `⚙️`).
- **Résilience tactile** : Écoute `selectionchange` debouncé (`160ms` tactile / `60ms` Desktop), maintient un snapshot mémoire (`cachedSelectedText`) sécurisé par `isInteractingWithPill` sur `pointerdown`/`mousedown` pour éviter la perte de sélection au tap, et suit le défilement via un écouteur `scroll` passif en capture.

## Conventions

- **Préfixe de log** : `[MM]` pour tous les messages console
- **Commentaires** : en français
- **Auteur** : MTF Karukera
- **Licence** : MPL-2.0
