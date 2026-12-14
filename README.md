# 🧩 Magic Manager for Gemini Notebook

![GitHub release](https://img.shields.io/badge/release-v1.29.1-green)
![GitHub license](https://img.shields.io/github/license/mtfkarukera/magic-manager?color=blue)

**Magic Manager** est une extension Firefox qui enrichit l'interface de **Google Gemini Notebook** (anciennement NotebookLM) sur [notebook.google.com](https://notebook.google.com/) avec des fonctionnalités avancées de productivité.

## ✨ Fonctionnalités

- 🔄 **Copie Inter-Carnets** — Copiez une ou plusieurs sources sélectionnées vers n'importe quel autre carnet sans quitter le carnet actuel (ré-import natif pour Drive, Web et YouTube, conversion Markdown enrichie pour les fichiers locaux).
- 🔍 **Recherche globale & Doublons** — Recherchez parmi toutes vos sources (avec bouton de réinitialisation croix ×) et filtrez les doublons potentiels (analyse sémantique par similarité de contenu sur 5 000 caractères).
- 🏷️ **Badges visuels de sources** — Identifiez instantanément la nature de vos sources (🔄 Google Drive, 🌐 Lien Web/YouTube, ▢ Upload Local) directement dans la liste des sources.
- 🔗 **Fusion intelligente** — Fusionnez plusieurs sources en un seul document.
- 📤 **Exports & Fusions Riche vs Simple** — Choisissez entre les modes "Riche" (mise en forme structurée complète, tableaux et images incluses) ou "Simple" (texte brut 100% garanti non-tronqué par les limites réseau de Google pour les documents très lourds). Disponible en Markdown et PDF pour les exports individuels, par lot et les fusions.
- 🖨️ **Aperçu PDF / Impression propre des Notes & Rapports (LaTeX)** — Ouvrez un aperçu A4 multi-pages propre (Desktop et Firefox Android) de vos Notes et Rapports sans troncature ni éléments d'interface parasites, avec équations LaTeX, tableaux et blocs de code préservés, choix d'inclure ou non les citations `[1]` et enregistrement direct au format PDF ou impression papier.
- 🗑️ **Suppression en ligne & par lot** — Supprimez des sources individuellement ou par lot, ainsi que les notes et artéfacts du Studio, directement depuis l'interface. La sélection est sécurisée par une empreinte de liste : si la liste subit des modifications (renommage, ajout, suppression, réordonnancement), la sélection est automatiquement réinitialisée avec une alerte utilisateur pour éviter toute erreur.
- 🔎 **Recherche & Filtres Studio** — Recherchez et filtrez les notes et artéfacts du Studio par texte et par type (résumés audio, quiz, cartes mentales, infographies, etc.) avec une pilule de recherche rétractable.
- 🎨 **Coloration syntaxique** — Mise en valeur du code dans les réponses du chat avec coloration syntaxique.
- 💬 **Export du chat** — Sauvegardez vos conversations avec l'IA sous forme de notes.
- 💬 **Citation rapide dans le chat (Quote-to-Prompt)** — Sélectionnez un extrait dans une réponse de l'IA pour faire apparaître une mini-bulle flottante « Citer » (positionnée au-dessus sur Desktop et en bas à droite sous les poignées sur Firefox Android pour éviter tout conflit avec le menu tactile natif). La sélection est automatiquement synthétisée (80 caractères max avec troncature « Tête + Queue » sur les mots entiers) et injectée sous forme de bloc Markdown (`> « extrait »`) dans le champ de saisie, avec support cumulatif multi-citations dans la même requête.
- ⌨️ **Raccourcis clavier** — Accélérez votre navigation avec des raccourcis dédiés (`Cmd/Ctrl+Shift+F` pour la recherche sources, `Cmd/Ctrl+Shift+E` pour le chat, `Cmd/Ctrl+Shift+L` pour la recherche Studio).

## ⚡ Performance & Sobriété énergétique

Magic Manager est optimisé pour être le plus léger possible et préserver vos ressources système :
- **0% CPU au repos** : L'observation des modifications de l'interface par MutationObserver est centralisée, debouncée à 250ms, et filtrée pour éviter tout calcul inutile lorsque la page est stable.
- **Requêtes directes via l'API interne (RPC)** : Pas de simulations de clics de souris ou de manipulations visuelles lentes. L'extension communique directement en tâche de fond avec l'API officielle sécurisée de Gemini Notebook pour toutes ses actions lourdes (suppression, fusion, etc.).
- **Zéro script persistant** : L'extension s'exécute uniquement sous forme de scripts de contenu injectés à la demande. Aucun script d'arrière-plan permanent ne consomme votre mémoire vive (RAM) inutilement.

## 🏷️ Logique de Versioning

Magic Manager adopte une numérotation sémantique pragmatique **`X.Y.Z`** :
- **`X` (Maturité Logicielle / Majeur)** : `1` atteste d'une version stable de production, mature, éprouvée et recommandée pour les travaux quotidiens et professionnels (faisant suite au cycle initial de R&D `0.X.X`).
- **`Y` (Branche Fonctionnelle / Sprints)** : Reflète l'historique et l'incrémentation continue de nos 28 sprints de développement.
- **`Z` (Consolidation & Patch)** : Indique les itérations d'audit technique, de robustesse, d'accessibilité et de maintenance qualité.

## 📦 Installation

### Depuis le store AMO (recommandé)

1. Rendez-vous sur la page de l'extension sur [addons.mozilla.org](https://addons.mozilla.org/).
2. Cliquez sur « Ajouter à Firefox ».
3. Ouvrez [Gemini Notebook](https://notebook.google.com/) et profitez des nouvelles fonctionnalités.

### Depuis les sources

1. Clonez ce dépôt :
   ```bash
   git clone https://github.com/mtfkarukera/magic-manager.git
   cd magic-manager
   ```
2. Ouvrez Firefox et allez dans `about:debugging#/runtime/this-firefox`.
3. Cliquez sur « Charger un module complémentaire temporaire ».
4. Sélectionnez le fichier `manifest.json` à la racine du projet.

## 🌍 Langues supportées

| Langue | Code |
|---|---|
| 🇬🇧 Anglais | `en` |
| 🇫🇷 Français | `fr` |
| 🇪🇸 Espagnol | `es` |
| 🇩🇪 Allemand | `de` |
| 🇧🇷 Portugais (Brésil) | `pt` |
| 🇯🇵 Japonais | `ja` |
| 🇻🇳 Vietnamien | `vi` |

## 🤝 Crédits

Ce projet s'appuie grandement sur l'analyse et l'ingénierie inverse de l'API interne de Gemini Notebook (anciennement NotebookLM) réalisées par le projet open-source [notebooklm-py](https://github.com/teng-lin/notebooklm-py). Un grand merci à ses contributeurs pour leur travail remarquable de documentation et d'exploration !

## 📄 Licence

Ce projet est distribué sous la licence [MPL-2.0](./LICENSE).

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une *issue* ou à soumettre une *pull request*.
