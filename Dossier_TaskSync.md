# Dossier de Modernisation : TaskSync Monorepo

**Auteur :** Agence DevOps (Agent AI)
**Date :** 15 Décembre 2025
**Projet :** TaskSync - Migration et Modernisation vers une Architecture Monorepo

---

## Table des Matières

1. [Introduction et Contexte](#1-introduction-et-contexte)
2. [Analyse de l'Existant et Problématique](#2-analyse-de-l-existant-et-problématique)
3. [Solution Préconisée : L'Architecture Monorepo](#3-solution-préconisée--l-architecture-monorepo)
4. [Choix Technologiques et Outils](#4-choix-technologiques-et-outils)
5. [Architecture Technique Détaillée](#5-architecture-technique-détaillée)
6. [Stratégie de Migration](#6-stratégie-de-migration)
7. [Industrialisation (CI/CD)](#7-industrialisation-cicd)
8. [Bilan et Perspectives](#8-bilan-et-perspectives)

---

## 1. Introduction et Contexte

TaskSync, startup innovante proposant une plateforme de gestion des tâches, fait face à une crise de croissance. Initialement développée par une petite équipe, la suite logicielle s'est fragmentée en plusieurs dépôts distincts (Frontend React, Backend NestJS, CLI Node.js, Librairie partagée). Cette structure, si elle permettait une autonomie apparente au début, est devenue un frein majeur à l'agilité et à la fiabilité des livraisons.

Ce dossier présente la stratégie de modernisation de TaskSync par l'adoption d'une architecture **Monorepo**. Il synthétise les travaux de recherche, de prototypage et d'analyse menés pour définir la meilleure trajectoire technique pour l'entreprise.

---

## 2. Analyse de l'Existant et Problématique

### 2.1 L'état actuel (Multirepo)

Actuellement, TaskSync gère 4 dépôts Git séparés :
*   `task-manager` (React)
*   `task-api` (NestJS)
*   `task-common` (Shared Lib)
*   `task-cli` (Node.js)

### 2.2 Les Douleurs Identifiées

*   **Enfer des Dépendances** : La librairie `task-common` doit être versionnée, publiée (npm ou privé), puis mise à jour dans `task-manager` et `task-api` à chaque modification. Cela crée une friction énorme et des décalages de version.
*   **Incohérence du Code** : Les règles de linting, de formatage (Prettier/ESLint) et les versions de TypeScript diffèrent entre les projets.
*   **Onboarding Complexe** : Un nouveau développeur doit cloner 4 dépôts, configurer 4 environnements (`.env`), et lancer 4 terminaux pour avoir une stack complète.
*   **CI/CD Redondante** : Chaque projet réimplémente ses pipelines de build et de test, gaspillant des ressources et du temps de maintenance.

---

## 3. Solution Préconisée : L'Architecture Monorepo

Le Monorepo (Dépôt Unique) consiste à regrouper l'ensemble du code source de l'entreprise dans un seul dépôt Git tout en gardant une modularité logique.

### 3.1 Pourquoi le Monorepo pour TaskSync ?

1.  **Code Sharing Instantané** : La librairie `shared` est consommée directement par l'API et le Web. Une modification dans l'interface `Task` est immédiatement visible (et casse la compilation si nécessaire) dans les projets dépendants. Plus de publication npm intermédiaire.
2.  **Atomic Commits** : Une fonctionnalité traversante (ex: ajouter un champ "priorité" à une tâche) peut être implémentée en *un seul commit* touchant le frontend, le backend et la librairie partagée. L'état du dépôt est toujours cohérent.
3.  **Standardisation** : Une seule configuration `tsconfig.base.json`, `eslint`, et `prettier` à la racine garantit la qualité du code partout.
4.  **Gestion de Projet Unifiée** : Une vue globale des issues et des PRs facilite la collaboration entre les équipes Frontend et Backend.

---

## 4. Choix Technologiques et Outils

Après une veille technologique approfondie sur les tendances 2024-2025, nous avons sélectionné la stack suivante :

### 4.1 Gestionnaire de Paquets : **pnpm**

*   **Pourquoi pas npm/yarn ?** `pnpm` est nettement plus rapide et économe en espace disque grâce à son système de stockage adressable par contenu (hard links).
*   **Workspaces** : Le support natif des workspaces de pnpm est excellent et forme la base de notre monorepo, permettant de lier localement les paquets.

### 4.2 Orchestration de Build : **Turborepo**

*   **Nx vs Turborepo** : Bien que Nx soit très puissant, Turborepo a été choisi pour sa simplicité de configuration, sa rapidité d'exécution (écrit en Go/Rust) et sa philosophie moins intrusive ("It just works"). Pour une équipe startup comme TaskSync, la courbe d'apprentissage réduite de Turborepo est un atout majeur.
*   **Remote Caching** : Turborepo permet de cacher les artefacts de build. Si un collègue a déjà buildé la branche `main`, je récupère son cache instantanément sans rien recompiler.

### 4.3 Frameworks Applicatifs

*   **Frontend** : **React** avec **Vite**. Vite offre une expérience de développement ultra-rapide comparée à Create React App ou Webpack classique.
*   **Backend** : **NestJS**. Conservé car robuste, typé et modulaire, s'intégrant parfaitement dans un écosystème TypeScript strict.

---

## 5. Architecture Technique Détaillée

Le prototype réalisé (`TaskSync/`) valide la structure suivante :

```text
TaskSync/
├── package.json          # Scripts globaux, dépendances dev communes
├── pnpm-workspace.yaml   # Définition des workspaces (apps/*, packages/*)
├── turbo.json            # Pipeline de build (ordre d'exécution, cache)
├── apps/
│   ├── api/              # NestJS (Port 3000)
│   │   └── package.json  # dep: "@task-sync/shared": "workspace:*"
│   ├── web/              # React + Vite (Port 5173)
│   │   └── package.json  # dep: "@task-sync/shared": "workspace:*"
│   └── cli/              # Node.js CLI tool
│       └── package.json  # dep: "@task-sync/shared": "workspace:*"
└── packages/
    └── shared/           # Interfaces TypeScript, Utils, Constants
        ├── package.json
        └── index.ts      # export interface Task { ... }
```

### 5.1Zoom sur le package `@task-sync/shared`

C'est la clé de voûte. Il contient les définitions de types (DTOs) :
```typescript
// packages/shared/index.ts
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  state: TaskStatus;
}
```
Dans `apps/api`, on l'utilise pour typer le contrôleur.
Dans `apps/web`, on l'utilise pour typer les props des composants React.
Si on change la propriété `title` en `name` dans `shared`, TypeScript va immédiatement surligner en rouge les erreurs dans `api` ET `web` avant même le commit.

---

## 6. Stratégie de Migration

La migration ne doit pas être un "Big Bang". Nous proposons une approche incrémentale :

1.  **Initialisation du Monorepo** : Création du squelette (comme fait dans le prototype).
2.  **Migration de la Shared Lib** : Copier le code de `task-common` vers `packages/shared`.
3.  **Migration du Frontend** : Déplacer `task-manager` dans `apps/web`. Adapter les imports pour pointer vers `@task-sync/shared`.
4.  **Migration du Backend** : Déplacer `task-api` dans `apps/api`. Adapter les imports.
5.  **Unification CI/CD** : Mettre en place le pipeline GitHub Actions utilisant `turbo build` et `turbo test`.

---

## 7. Industrialisation (CI/CD)

Avec Turborepo, le pipeline CI/CD est drastiquement simplifié et accéléré.

### Exemple de Workflow GitHub Actions

```yaml
name: CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - name: Build and Test
        run: pnpm turbo run build test lint
```

**Intelligence du Build** : Si je ne modifie que le dossier `apps/web`:
*   Turborepo détecte que `apps/api` et `packages/shared` n'ont pas changé.
*   Il restaure leurs artefacts depuis le cache (immédiat).
*   Il ne re-build et ne re-teste que `apps/web`.
*   **Gain de temps estimé : 60% à 80% sur les temps de CI.**

---

## 8. Bilan et Perspectives

Le prototype réalisé démontre la viabilité et la puissance de l'approche Monorepo pour TaskSync.

**Bénéfices immédiats :**
*   **Vélocité** : Finies les publications npm internes et les délais de synchro.
*   **Qualité** : Typescript "End-to-End" garanti. Refactoring sûrs.
*   **Expérience Développeur (DX)** : Un seul `pnpm install`, un seul `pnpm dev` pour tout lancer.

**Risques maîtrisés :**
*   Le temps de build initial peut augmenter, mais il est compensé par le caching de Turborepo.
*   Nécessite une rigueur sur les frontières entre modules (éviter les imports circulaires), gérée par des règles ESLint strictes.

**Conclusion :**
TaskSync a tout intérêt à adopter cette architecture dès maintenant pour soutenir sa croissance future, faciliter l'arrivée de nouveaux développeurs et garantir la robustesse de sa plateforme.
