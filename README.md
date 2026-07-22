# Core Banking Sécurisé - Frontend (Portail Agent & Admin)

Ce dépôt contient l'interface utilisateur web (Frontend) du projet **Core Banking Sécurisé**. Il a été développé avec **Next.js** et **React** pour offrir une interface moderne, performante et responsive.

## 🎯 Objectif du Projet
Le système global est un socle bancaire sécurisé basé sur le modèle **Zero Trust** et conforme aux réglementations de la **BCEAO**. Ce portail Frontend permet aux différents acteurs de la banque (Directeur, Agent KYC, Comptable, Analyste Crédit, Caissier et Super Admin) d'interagir avec les microservices backend de manière sécurisée et fluide.

## 🚀 Fonctionnalités Principales

- **Authentification & Gestion des Rôles (RBAC) :** Connexion sécurisée et affichage conditionnel des modules selon le rôle de l'agent.
- **Tableau de Bord Unifié :** Vue centralisée sur l'état de la banque avec des indicateurs BCEAO en temps réel (Ratio Crédits/Dépôts).
- **Module KYC :** Création, validation et suivi de l'identité des clients.
- **Module Épargne & Dépôts :** Gestion des comptes courants (DAV), dépôts à terme (DAT) et opérations de caisse.
- **Module Crédits :** Instruction, octroi, génération d'échéanciers et suivi des remboursements.
- **Comptabilité (Grand Livre) :** Consultation immuable des écritures comptables en partie double.
- **Administration & Zero Trust :** 
  - Paramétrage dynamique du moteur de crédits.
  - Gestion des utilisateurs et de leurs accès.
  - Audit Anti-Fraude Global (traçabilité de 100% des requêtes).

## 🛠️ Stack Technologique
- **Framework :** Next.js 14 / React 18
- **Langage :** TypeScript / JavaScript
- **Styling :** CSS Modules / Variables CSS natives (Mode Sombre / Clair géré dynamiquement)
- **Architecture :** App Router (Next.js)

## 📦 Installation et Démarrage

1. Cloner le dépôt :
   ```bash
   git clone <url_du_depot_frontend>
   cd frontend
   ```
2. Installer les dépendances :
   ```bash
   npm install
   ```
3. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```
4. Accéder à l'application sur `http://localhost:3000`

## 🔒 Sécurité
Dans le cadre de l'architecture Zero Trust, le frontend ne stocke aucune donnée métier sensible à long terme. Il s'appuie sur le système d'authentification et envoie des requêtes sécurisées vers l'API Gateway du backend.

---
*Projet développé dans le cadre de la soutenance de conception d'une architecture Core Banking sécurisée et résiliente.*
