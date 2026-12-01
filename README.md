# Portfolio Web — Khadija Marie Dione

Application web portfolio éditoriale conçue pour **Khadija Marie Dione** (Étudiante en 2e année de MIAGE au CESAG — Informatique & Gestion, Data Analysis, Finance, Business Intelligence).

## Fonctionnalités principales

- **Design éditorial minimaliste** respectant la palette définie : Crème (`#FAF7F2`), Rose champagne (`#E8CFCB`), Taupe (`#A3948B`) et Burgundy (`#702D43`).
- **Mode Clair & Mode Sombre** avec bascule fluide et persistance dans le navigateur.
- **Bilingue Français / Anglais (FR / EN)** sur l'ensemble du site et des projets.
- **Galerie de projets filtrable par domaine** avec fiches détaillées (Contexte, Rôle, Outils, Points clés, liens GitHub/Live/PDF) et **zoom Lightbox** sur les visuels.
- **Espace Administration (`/admin`)** protégé par mot de passe pour gérer en autonomie :
  - Projets (ajout, édition, suppression, upload d'images et PDF)
  - Profil, coordonnées, liens LinkedIn / GitHub / WhatsApp, upload du CV PDF et photo de portrait
  - Compétences, parcours et certifications
  - Boîte de réception des messages du formulaire de contact

## Démarrage en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrez ensuite :
- Portfolio : `http://localhost:3000`
- Espace Admin : `http://localhost:3000/admin` (mot de passe par défaut défini dans `.env.example` : `khadija-admin-2026` — **à changer avant toute mise en ligne**).

## Variables d'environnement (`.env.local`)

| Variable | Description |
| --- | --- |
| `ADMIN_PASSWORD` | Mot de passe de connexion à `/admin` |
| `ADMIN_SESSION_SECRET` | Clé secrète aléatoire pour signer le cookie de session admin |
| `RESEND_API_KEY` *(optionnel)* | Clé API [Resend](https://resend.com) pour recevoir aussi les messages du formulaire par email |
| `CONTACT_TO_EMAIL` *(optionnel)* | Adresse email destinataire si `RESEND_API_KEY` est configurée |
