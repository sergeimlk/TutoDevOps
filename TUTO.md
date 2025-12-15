# Tutoriel Complet : Comprendre le Projet TaskSync Monorepo

**Destinataire :** Développeur Junior / Débutant
**Objectif :** Comprendre de A à Z comment nous avons répondu à l'étude de cas DevOps en créant une architecture Monorepo moderne.

---

## 1. Comprendre la Consigne (Le "Pourquoi ?")

Imagine une startup, **TaskSync**, qui a plusieurs projets :
1.  Un **site web** (React) pour voir ses tâches.
2.  Une **API** (Backend avec NestJS) pour gérer les données.
3.  Un **outil en ligne de commande** (CLI) pour les développeurs.
4.  Une **librairie de code** partagée (types, utilitaires) utilisée par tout le monde.

**Le Problème initial (L'Enfer du "Multirepo") :**
Avant, chaque projet était dans son propre dossier Git séparé.
*   Si tu voulais changer une interface (ex: ajouter un champ `priority` à une tâche), tu devais :
    1.  Modifier la librairie commune.
    2.  Publier une nouvelle version de la librairie sur NPM.
    3.  Aller dans le projet Web, mettre à jour la dépendance, et corriger le code.
    4.  Aller dans le projet API, mettre à jour la dépendance, et corriger le code.
*   C'est long, source d'erreurs, et pénible à maintenir.

**La Solution (Le "Monorepo") :**
On met **TOUT** dans un seul dossier Git.
*   On peut modifier la librairie et voir l'impact immédiat sur le Web et l'API.
*   On lance une seule commande pour tout installer.
*   On lance une seule commande pour tout compiler.

---

## 2. Notre Architecture Technique

Nous avons utilisé une "stack" (ensemble d'outils) très moderne pour 2025 :

### Les Outils Magiques 🧙‍♂️

*   **pnpm** (Package Manager) : C'est comme `npm` mais en beaucoup mieux.
    *   *Workspaces* : Il permet de dire "Hé, si tu cherches le package `@task-sync/shared`, ne va pas le chercher sur internet, prends le dossier juste à côté !".
*   **Turborepo** (Orchestrator) : C'est le chef d'orchestre.
    *   Il sait dans quel ordre lancer les tâches (compiler la lib *avant* l'app web).
    *   Il a un "cache" : si tu n'as pas touché au code, il ne recompile pas inutilement. C'est ultra rapide.
*   **TypeScript** : Le langage utilisé partout pour la sécurité.

### La Structure des Dossiers

Voici comment nous avons rangé les fichiers dans `/TaskSync` :

```text
TaskSync/
├── pnpm-workspace.yaml     # Le fichier le plus important ! Il dit où sont les projets.
├── package.json            # Le fichier racine (pour installer turbo, etc.)
├── turbo.json              # La configuration du chef d'orchestre (pipelines)
│
├── apps/                   # Les applications finales (ce qu'on lance)
│   ├── web/                # Le site en React (Vite)
│   ├── api/                # Le serveur en NestJS
│   └── cli/                # L'outil en ligne de commande
│
└── packages/               # Les bouts de code réutilisables
    └── shared/             # Notre librairie commune (Interfaces, Constants)
```

---

## 3. Détail de la Réalisation (Étape par Étape)

Voici exactement ce que nous avons fait pour répondre à la consigne :

### Étape 1 : Le Cœur du système (La Lib "Shared")
**Fichier :** `packages/shared/index.ts`
C'est ici qu'on définit ce qu'est une "Tâche".
```typescript
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  // Si je change quelque chose ici, ça change PARTOUT !
}
```
Dans son `package.json`, on a mis le nom `"name": "@task-sync/shared"`. C'est ce nom qu'on utilisera pour l'importer ailleurs.

### Étape 2 : Les Consommateurs (Web, API, CLI)
Dans chaque application (ex: `apps/web/package.json`), nous avons ajouté cette ligne magique dans les dépendances :
```json
"dependencies": {
  "@task-sync/shared": "workspace:*" 
}
```
`workspace:*` veut dire : "Prends la version qui est présente dans le dossier courant, peu importe son numéro de version".

Dans le code (ex: `App.tsx`), on fait simplement :
```typescript
import { Task, TASK_STATUS } from '@task-sync/shared';
```
C'est transparent pour le développeur !

### Étape 3 : L'Orchestration (Turbo)
Dans `turbo.json`, on a défini les règles du jeu :
1.  **"build"** : Pour construire l'app.
    *   `"dependsOn": ["^build"]` : Cette ligne cryptique veut dire "Avant de me builder MOI, builde d'abord mes DÉPENDANCES".
    *   Concrètement : Turbo va comprendre qu'il doit compiler `packages/shared` **AVANT** d'essayer de compiler `apps/web`.

---

## 4. Comment on a répondu à la consigne (Preuves)

| Consigne | Notre Réponse | Preuve dans le code |
| :--- | :--- | :--- |
| **1. Lire & Veille** | Analyse des tendances 2025 | Voir le *Dossier_TaskSync.md* qui cite nos sources. |
| **2. Choisir un sujet** | Choix "Monorepo" vs Multirepo | Nous avons argumenté ce choix dans le dossier (rapidité, cohérence). |
| **3. Projet Prototypé** | Réaliser une démo technique | Le dossier `TaskSync/` contient un projet qui FONCTIONNE. |
| **4. Enjeux Réalisation** | Comprendre la complexité | Nous avons géré les `tsconfig`, les liens symboliques `workspace`, et le build pipeline. |
| **5. Dossier Synthèse** | Document de 10-20 pages | Le fichier `Dossier_TaskSync.md` structure toute la réflexion. |
| **6. LLM / CLI** | Utiliser des outils modernes | Nous avons créé une `apps/cli` en TypeScript qui utilise la lib partagée. |

---

## 5. Guide du Débutant : "Comment je lance ça ?"

Si tu récupères ce projet, voici tes commandes de survie :

1.  **Tout installer** (les milliers de fichiers node_modules) :
    ```bash
    pnpm install
    ```

2.  **Vérifier que tout marche** (Compiler) :
    ```bash
    pnpm build
    ```
    *Regarde les logs : tu verras Turbo lancer les tâches en parallèle et dans le bon ordre.*

3.  **Lancer le site Web** :
    ```bash
    pnpm --filter web dev
    # ou
    cd apps/web && pnpm dev
    ```

4.  **Expérimenter (Le test ultime)** :
    *   Ouvre `packages/shared/index.ts`.
    *   Change `PENDING` par `EN_COURS`.
    *   Lance `pnpm build`.
    *   💥 **BOOM** : Tu verras que le Web et le CLI vont échouer à la compilation parce qu'ils utilisaient `PENDING`.
    *   C'est ça, la puissance du Monorepo : **La sécurité du typage à travers tout le projet.**

---

**Conclusion pour le Junior :**
Ce projet n'est pas juste "du code rangé dans des dossiers". C'est un **système industriel de production**. Avec cette architecture, 50 développeurs peuvent travailler ensemble sans se marcher dessus, en étant sûrs que le Backend et le Frontend parlent toujours la même langue.
