# Explication du Projet - Site E-commerce

---

## Introduction

Ce projet consiste à concevoir et développer un site e-commerce complet de vente de vêtements, chaussures et accessoires en ligne. Il s'adresse à deux types d'utilisateurs : les **clients** qui achètent des produits, et les **administrateurs** qui gèrent la plateforme.

---

## Pourquoi ce projet ?

De plus en plus de personnes préfèrent acheter en ligne plutôt que de se déplacer en magasin. Ce site a pour objectif de :
- Permettre aux clients d'acheter des produits facilement depuis chez eux
- Offrir aux vendeurs une plateforme pour présenter et vendre leurs produits
- Centraliser la gestion des ventes, des stocks et des clients

---

## Architecture du site

### Partie Client (front-office)

Le client peut :
1. **Parcourir le catalogue** — Voir tous les produits, filtrer par catégorie, prix, taille
2. **Rechercher des produits** — Barre de recherche intuitive
3. **Voir le détail d'un produit** — Photos, description, prix, sélection taille/couleur
4. **Ajouter au panier** — Gérer les quantités
5. **Passer commande** — Renseigner son adresse et payer en ligne
6. **Créer un compte** — Suivre ses commandes et gérer ses informations

### Partie Administrateur (back-office)

L'administrateur peut :
1. **Gérer les produits** — Ajouter, modifier, supprimer des articles
2. **Gérer les commandes** — Voir les commandes, changer leur statut (en attente, expédiée, livrée)
3. **Gérer les utilisateurs** — Voir et gérer les comptes clients
4. **Consulter les statistiques** — Tableau de bord avec KPIs et graphiques

---

## Choix techniques

### Frontend : HTML, CSS, JavaScript

**Pourquoi ?**
- Pas de framework lourd — plus léger, plus rapide
- Idéal pour un projet pédagogique
- Contrôle total sur le design minimaliste

### Backend : Python

**Pourquoi ?**
- Langage clair et lisible
- Excellente gestion des API (Flask ou Django)
- Grande communauté et bibliothèques pour le e-commerce

---

## Design : Minimaliste & Bleu Moderne

### Philosophie du design

Un design minimaliste signifie :
- **Moins d'éléments, plus de clarté** — Chaque élément a une raison d'être
- **Beaucoup d'espace blanc** — Pour aérer le contenu et guider le regard
- **Typographie simple** — Une seule police, lisible
- **Palette restreinte** — 2-3 couleurs principales maximum

### Pourquoi le bleu ?

Le bleu est la couleur la plus appréciée dans le e-commerce car elle inspire :
- **Confiance** — Les clients font confiance à un site bleu (utilisé par PayPal, Stripe, Facebook)
- **Professionnalisme** — Donne un aspect sérieux et fiable
- **Sérénité** — Couleur apaisante pour l'expérience d'achat

### Palette utilisée

```
Bleu profond  → #1E40AF  → Header, footer, titres majeurs
Bleu moderne  → #2563EB  → Boutons, liens, éléments interactifs
Bleu clair    → #3B82F6  → Survol, hover
Blanc         → #FFFFFF  → Fonds, cards, contenu
Gris clair    → #F1F5F9  → Fonds alternés
Gris foncé    → #0F172A  → Texte principal
```

---

## Structure des fichiers (à venir)

```
/
├── index.html          → Page d'accueil client
├── catalogue.html      → Liste des produits
├── produit.html        → Détail d'un produit
├── panier.html         → Panier d'achat
├── paiement.html       → Page de paiement
├── compte.html         → Compte client
├── connexion.html      → Connexion / Inscription
│
├── admin/
│   ├── dashboard.html  → Tableau de bord
│   ├── produits.html   → Gestion des produits
│   └── commandes.html  → Gestion des commandes
│
├── css/
│   └── style.css       → Design system + styles
│
└── js/
    └── script.js       → Interactions (panier, filtres)
```

---

## Glossaire

| Terme | Définition |
|-------|-----------|
| **E-commerce** | Achat et vente de biens sur Internet |
| **Frontend** | Partie visible par l'utilisateur (interface) |
| **Backend** | Partie cachée qui gère la logique et les données |
| **Design System** | Ensemble de règles visuelles (couleurs, polices, composants) |
| **Wireframe** | Schéma fonctionnel d'une page (sans design) |
| **Maquette** | Version design final d'une page |
| **Prototype** | Maquettes cliquables reliées entre elles |
| **KPI** | Indicateur de performance (ex : nombre de ventes) |
| **CRUD** | Create, Read, Update, Delete (opérations de base sur les données) |

---

## Notes d'avancement

### Étape 1 : Planification ✅
- Analyse du cahier des charges
- Définition du design system (couleurs, typos, composants)
- Création de l'arborescence du site
- Planification des 10 pages à concevoir

### Étape 2 : Design System ✅
- Palette de couleurs définie
- Typographie choisie (Inter)
- Composants de base spécifiés (boutons, inputs, cards, navigation)
- Grille responsive planifiée

### Étape 3 : Wireframes ✅
- 10 pages schématisées en texte

### Étape 4 : Maquettes (à venir)
- Application des couleurs et styles
- Versions desktop, tablette, mobile

### Étape 5 : Prototype (à venir)
- Liens entre les pages
- Interactions simulées
