# Détails du Projet - Conception Site E-commerce

---

## Phase 1 : Design System

### 1.1 Palette de couleurs

| Rôle | Code Hex | Usage |
|------|----------|-------|
| Bleu profond | `#1E40AF` | Header, footer, titres principaux |
| Bleu moderne | `#2563EB` | Boutons primaires, liens, accents |
| Bleu clair | `#3B82F6` | Hover, survol des éléments interactifs |
| Bleu très clair | `#DBEAFE` | Fond des alertes info, badges |
| Blanc pur | `#FFFFFF` | Fonds de cartes, modales, contenu |
| Gris fond | `#F8FAFC` | Fond de page alterné |
| Gris clair | `#E2E8F0` | Bordures, séparateurs |
| Gris texte | `#64748B` | Texte secondaire |
| Gris foncé | `#0F172A` | Texte principal |
| Vert succès | `#10B981` | Validation, confirmation |
| Rouge erreur | `#EF4444` | Erreurs, suppression |

### 1.2 Typographie

**Police principale :** Inter (Google Font) — propre, lisible, moderne.

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

| Élément | Taille | Graisse |
|---------|--------|---------|
| H1 | 2.5rem (40px) | 700 |
| H2 | 2rem (32px) | 600 |
| H3 | 1.5rem (24px) | 600 |
| H4 | 1.25rem (20px) | 600 |
| Corps | 1rem (16px) | 400 |
| Petit texte | 0.875rem (14px) | 400 |
| Légende | 0.75rem (12px) | 400 |

### 1.3 Espacements

Grille basée sur 4px :
- `4px / 8px / 12px / 16px / 20px / 24px / 32px / 40px / 48px / 64px`

Conteneur max-width : `1200px`, centré avec marges automatiques.

### 1.4 Ombres

- Card : `0 1px 3px rgba(0,0,0,0.08)`
- Dropdown : `0 4px 12px rgba(0,0,0,0.12)`
- Modale : `0 8px 24px rgba(0,0,0,0.16)`

### 1.5 Composants de base

#### Boutons

| Type | Fond | Texte | Bordure | Hover |
|------|------|-------|---------|-------|
| Primaire | `#2563EB` | Blanc | - | `#1E40AF` |
| Secondaire | Transparent | `#2563EB` | `#2563EB` | Fond `#DBEAFE` |
| Danger | `#EF4444` | Blanc | - | `#DC2626` |
| Désactivé | `#E2E8F0` | `#94A3B8` | - | - |

Hauteur : `40px` (sm: `32px`, lg: `48px`), border-radius : `8px`.

#### Inputs

Hauteur `40px`, bordure `1px solid #E2E8F0`, border-radius `8px`, padding `12px`.
Focus : bordure `#2563EB` + box-shadow bleu léger.

#### Cards

Fond blanc, border-radius `12px`, padding `24px`, ombre légère.

#### Navigation

- Header fixe (hauteur `64px`), fond blanc, bordure basse `#E2E8F0`
- Éléments de navigation en `#475569`, hover `#2563EB`
- Lien actif : bleu + souligné ou indicateur

### 1.6 Grille responsive

Breakpoints :
- Mobile : `< 640px`
- Tablet : `640px - 1024px`
- Desktop : `> 1024px`

Système : CSS Grid / Flexbox. 12 colonnes sur desktop, 6 sur tablet, 1-2 sur mobile.

---

## Phase 2 : Arborescence & Flux

### 2.1 Plan du site

```
ACCUEIL
├── CATALOGUE
│   ├── Résultats (grille produits)
│   ├── Filtres (catégorie, prix, taille)
│   └── Recherche (barre)
│       └── DÉTAIL PRODUIT
│           ├── Images produit (galerie)
│           ├── Infos (nom, prix, description)
│           ├── Sélecteurs (taille, couleur, quantité)
│           ├── Bouton "Ajouter au panier"
│           └── Bouton "Acheter maintenant"
│
├── PANIER
│   ├── Liste articles (image, nom, quantité, prix)
│   ├── Total (sous-total, frais, total)
│   └── Bouton "Passer la commande"
│
├── PAIEMENT
│   ├── Récapitulatif commande
│   ├── Adresse livraison (formulaire)
│   └── Paiement (carte bancaire / virement)
│       └── CONFIRMATION (Numéro de commande, récap)
│
├── COMPTE CLIENT
│   ├── CONNEXION / INSCRIPTION
│   │   ├── Email + mot de passe
│   │   └── Confirmation mot de passe
│   └── TABLEAU DE BORD
│       ├── Informations personnelles
│       └── Historique des commandes
│
└── ADMIN (espace séparé /login admin)
    ├── DASHBOARD
    │   ├── KPIs (ventes, commandes, clients)
    │   └── Graphiques (évolution ventes)
    │
    ├── GESTION PRODUITS
    │   ├── Liste (tableau avec recherche)
    │   └── Ajout / Modification (formulaire)
    │
    ├── GESTION COMMANDES
    │   ├── Liste (tableau avec statut)
    │   └── Détail commande (ligne par ligne)
    │
    └── GESTION UTILISATEURS
        ├── Liste (tableau)
        └── Détail / Modifier rôle
```

### 2.2 Flux utilisateur principal

```
Visiteur → Accueil → Catalogue → Détail → Panier → (Connexion) → Paiement → Confirmation
```

### 2.3 Flux administrateur

```
Admin → Dashboard → Gestion (produits/commandes/utilisateurs) → Actions (CRUD)
```

---

## Phase 3 : Wireframes (descriptions)

### Page 1 : Accueil

```
┌────────────────────────────────────────────────────┐
│ [Logo]  [Catalogue]  [Mon Compte]  [🔍]  [🛒(3)] │ ← Header
├────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────┐  │
│ │           HERO BANNER                        │  │
│ │   "Nouvelle Collection Été 2025"             │  │
│ │   [CTA : Découvrir →]                        │  │
│ └──────────────────────────────────────────────┘  │
│                                                     │
│ Catégories                                         │
│ ┌────┐ ┌────┐ ┌────┐                               │
│ │Vêt.│ │Chau.│ │Acc.│                               │
│ └────┘ └────┘ └────┘                               │
│                                                     │
│ Produits Vedettes                                   │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐               │
│ │Image │ │Image │ │Image │ │Image │               │
│ │Nom    │ │Nom    │ │Nom    │ │Nom    │               │
│ │Prix   │ │Prix   │ │Prix   │ │Prix   │               │
│ └──────┘ └──────┘ └──────┘ └──────┘               │
│                                                     │
├────────────────────────────────────────────────────┤
│ [Logo]  © 2025 - Mentions légales - CGV             │ ← Footer
└────────────────────────────────────────────────────┘
```

### Page 2 : Catalogue

```
┌────────────────────────────────────────────────────┐
│ [Logo]  [Catalogue]  [Mon Compte]  [🔍]  [🛒(3)] │
├──────────────┬─────────────────────────────────────┤
│ FILTRES      │ Résultats (12 produits)             │
│ ─────────    │ ┌────┐ ┌────┐ ┌────┐               │
│ Catégorie :  │ │Img │ │Img │ │Img │               │
│ ☑ Vêtements  │ │Nom │ │Nom │ │Nom │               │
│ ☐ Chaussures │ │Prix│ │Prix│ │Prix│               │
│ ☐ Accessoires│ └────┘ └────┘ └────┘               │
│              │ ┌────┐ ┌────┐ ┌────┐               │
│ Prix :       │ │Img │ │Img │ │Img │               │
│ [Min—Max]    │ │Nom │ │Nom │ │Nom │               │
│              │ │Prix│ │Prix│ │Prix│               │
│ Taille :     │ └────┘ └────┘ └────┘               │
│ ☑ S  ☐ M    │                                     │
│ ☐ L  ☐ XL   │ Pages : ◀ 1 2 3 4 ▶                │
├──────────────┴─────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 3 : Détail Produit

```
┌────────────────────────────────────────────────────┐
│ [Logo]  [Catalogue]  [Mon Compte]  [🔍]  [🛒(3)] │
├────────────────────────────────────────────────────┤
│ Accueil > Vêtements > T-Shirt Blanc                │
│                                                     │
│ ┌──────────┐  ┌────────────────────────────┐       │
│ │ Grande   │  │ T-Shirt Blanc Premium       │       │
│ │ Image    │  │ ★★★★☆ (24 avis)            │       │
│ │ Produit  │  │                              │       │
│ │          │  │ Prix : 29,99 €               │       │
│ │ ┌──┐┌──┐ │  │                              │       │
│ │ │m1││m2│ │  │ Taille : [S] [M] [L] [XL]  │       │
│ │ └──┘└──┘ │  │ Couleur : [●] [●] [●]       │       │
│ └──────────┘  │ Quantité : [-] 1 [+]         │       │
│               │                              │       │
│               │ [Ajouter au panier +]        │       │
│               │ [Acheter maintenant]         │       │
│               └────────────────────────────┘       │
│                                                     │
│ Description :                                        │
│ T-shirt en coton biologique, coupe regular...        │
│                                                     │
│ Avis clients : [... ]                                │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 4 : Panier

```
┌────────────────────────────────────────────────────┐
│ [Logo]  [Catalogue]  [Mon Compte]  [🔍]  [🛒(3)] │
├────────────────────────────────────────────────────┤
│ Mon Panier (3 articles)                             │
│                                                     │
│ ┌────────────────────────────────────────────┐     │
│ │ [Img] T-Shirt Blanc    Taille M  ─ 2 +  29€ │     │
│ │                        [Supprimer]           │     │
│ ├────────────────────────────────────────────┤     │
│ │ [Img] Jean Bleu        Taille 32 ─ 1 +  49€ │     │
│ │                        [Supprimer]           │     │
│ ├────────────────────────────────────────────┤     │
│ │ [Img] Casquette        Unique    ─ 1 +  19€ │     │
│ │                        [Supprimer]           │     │
│ └────────────────────────────────────────────┘     │
│                                                     │
│ Résumé :                                            │
│ Sous-total : 97,00 €                                │
│ Livraison : 4,90 €                                  │
│ Total : 101,90 €                                    │
│                                                     │
│ [Code promo : ________] [Appliquer]                  │
│                                                     │
│              [Passer la commande →]                  │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 5 : Paiement

```
┌────────────────────────────────────────────────────┐
│ Panier > Paiement                                   │
├────────────────────────────────────────────────────┤
│ ┌──────────────┐  ┌────────────────────────┐       │
│ │ Adresse      │  │ Récapitulatif          │       │
│ │ Livraison    │  │                        │       │
│ │              │  │ 3 articles : 97,00 €   │       │
│ │ [Prénom]     │  │ Livraison : 4,90 €    │       │
│ │ [Nom]        │  │ Total : 101,90 €      │       │
│ │ [Adresse]    │  │                        │       │
│ │ [Ville]      │  │ [Payer 101,90 € →]    │       │
│ │ [Code postal]│  └────────────────────────┘       │
│ │ [Pays]       │                                    │
│ └──────────────┘                                    │
│                                                     │
│ Mode de paiement :                                  │
│ ○ Carte bancaire  ○ Virement                        │
│                                                     │
│ [Numéro de carte : ____ ____ ____ ____]             │
│ [Date : MM/AA] [CVV : ___]                          │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 6 : Connexion / Inscription

```
┌────────────────────────────────────────────────────┐
│          ┌─────────────────────┐                    │
│          │  CONNEXION          │                    │
│          │                     │                    │
│          │  Email : [______]   │                    │
│          │  Mdp :   [______]   │                    │
│          │                     │                    │
│          │ [Se connecter]      │                    │
│          │                     │                    │
│          │ Pas de compte ?     │                    │
│          │ [Créer un compte]   │                    │
│          └─────────────────────┘                    │
│                                                     │
│          ┌─────────────────────┐                    │
│          │  INSCRIPTION        │                    │
│          │                     │                    │
│          │  Prénom : [______]  │                    │
│          │  Nom :    [______]  │                    │
│          │  Email :  [______]  │                    │
│          │  Mdp :    [______]  │                    │
│          │  Confirmer:[______] │                    │
│          │                     │                    │
│          │ [Créer mon compte]  │                    │
│          └─────────────────────┘                    │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 7 : Compte Client

```
┌────────────────────────────────────────────────────┐
│ [Logo]  [Catalogue]   [Mon Compte ▼]  [🛒(3)]    │
├────────────────────────────────────────────────────┤
│ Mon Compte                                         │
│                                                     │
│ ┌──────────────────────────────────────────────┐   │
│ │ Informations personnelles                     │   │
│ │ Nom : Jean Dupont                             │   │
│ │ Email : jean@email.com                        │   │
│ │ [Modifier]                                    │   │
│ └──────────────────────────────────────────────┘   │
│                                                     │
│ ┌──────────────────────────────────────────────┐   │
│ │ Mes Commandes                                 │   │
│ │ ───────────────────────────────────────       │   │
│ │ #1042 - 01/06/2025 - 89,90€   ✅ Livrée     │   │
│ │ #1041 - 15/05/2025 - 45,50€   ✅ Livrée     │   │
│ │ #1038 - 02/05/2025 - 129,99€  ❌ Annulée    │   │
│ │ [Voir tout]                                   │   │
│ └──────────────────────────────────────────────┘   │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 8 : Dashboard Admin

```
┌────────────────────────────────────────────────────┐
│ ADMIN  [Dashboard] [Produits] [Commandes] [Users] │
├────────────────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐               │
│ │ 1 247 │ │ 89   │ │ 12   │ │ 3 450 │              │
│ │ Ventes│ │ Cdes │ │ Nouv.│ │Client │              │
│ │  mois │ │ jour │ │ cdes │ │ total │              │
│ └──────┘ └──────┘ └──────┘ └──────┘               │
│                                                     │
│ ┌────────────────────────────────────────────┐     │
│ │ Graphique : Évolution des ventes (30 jours) │     │
│ │ ▁▂▃▄▅▆▇█▇▆▅▄▃▂▁ (placeholder chart)       │     │
│ └────────────────────────────────────────────┘     │
│                                                     │
│ ┌────────────────────────────────────────────┐     │
│ │ Dernières commandes                        │     │
│ │ #1050 - Dupont  - 89,90€  - En préparation │     │
│ │ #1049 - Martin  - 45,00€  - Expédiée      │     │
│ │ #1048 - Durand  - 129,00€ - En attente    │     │
│ └────────────────────────────────────────────┘     │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

### Page 9 : Gestion Produits (Admin)

```
┌────────────────────────────────────────────────────┐
│ ADMIN  [Dashboard] [Produits] [Commandes] [Users] │
├────────────────────────────────────────────────────┤
│ Produits                          [+ Ajouter]      │
│                                                     │
│ [Rechercher..._______]                              │
│                                                     │
│ Image │ Nom         │ Prix  │ Stock │ Cat.  │Actions│
│ ──────┼─────────────┼───────┼───────┼───────┼──────│
│ [img] │ T-Shirt B.  │ 29€   │ 45    │ Vêt.  │ ✎ 🗑 │
│ [img] │ Jean Bleu   │ 49€   │ 12    │ Vêt.  │ ✎ 🗑 │
│ [img] │ Casquette R.│ 19€   │ 78    │ Acc.  │ ✎ 🗑 │
│ [img] │ Sneakers W. │ 89€   │ 23    │ Chau. │ ✎ 🗑 │
│                                                     │
│ Pages : ◀ 1 2 3 ▶                                  │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘

Formulaire Ajout/Modification (modale ou page) :
┌──────────────────────────────────────────────────┐
│ [Nom produit : _________________________]         │
│ [Description : _________________________]         │
│ [Prix : _____]  [Stock : _____]                   │
│ [Catégorie : ▼ Vêtements]                         │
│ [Image : [Parcourir...]]                          │
│                                                   │
│ [Enregistrer]  [Annuler]                          │
└──────────────────────────────────────────────────┘
```

### Page 10 : Gestion Commandes & Utilisateurs (Admin)

```
┌────────────────────────────────────────────────────┐
│ ADMIN  [Dashboard] [Produits] [Commandes] [Users] │
├────────────────────────────────────────────────────┤
│ Commandes                                          │
│                                                     │
│ N°     │ Client  │ Date       │ Total │ Statut     │
│ ────── │ ─────── │ ────────  │ ───── │ ─────────  │
│ #1050  │ Dupont  │ 05/07     │ 89€   │ [En prépa ▼]│
│ #1049  │ Martin  │ 04/07     │ 45€   │ [Expédiée ▼]│
│ #1048  │ Durand  │ 03/07     │ 129€  │ [En attente▼]│
│                                                     │
│ ──── ou onglet suivant : ────                       │
│                                                     │
│ Utilisateurs                                        │
│                                                     │
│ Nom     │ Email           │ Rôle     │ Date     │
│ ─────── │ ────────────── │ ───────│ ─────────│
│ J. Dup. │ jean@mail.com  │ Client  │ 01/2025  │
│ Admin   │ admin@mail.com │ Admin   │ 01/2025  │
├────────────────────────────────────────────────────┤
│ Footer                                             │
└────────────────────────────────────────────────────┘
```

---

## Phase 4 : Maquettes Haute Fidélité

Application du design system sur chaque wireframe.

**Étapes par page :**
1. Grille et mise en page (positionnement des blocs)
2. Typographie (appliquer les styles texte)
3. Couleurs (fond, bordures, accents)
4. Composants (boutons, inputs, cards)
5. États interactifs (hover, focus, actif)
6. Responsive (tablette et mobile)

**Règles générales :**
- Padding section : `80px` vertical, `24px` horizontal
- Espacement entre cartes produits : `24px`
- Header fixe en `position: sticky`
- Images produit : ratio `1:1`, `object-fit: cover`, `border-radius: 8px`

**Responsive :**
- Desktop (> 1024px) : 4 colonnes produits, header complet
- Tablet (640-1024px) : 2 colonnes, menu hamburger
- Mobile (< 640px) : 1 colonne, tout en stacked

---

## Phase 5 : Prototype Interactif

Liens entre les pages maquettées :

```
[Accueil] ──→ [Catalogue] ──→ [Détail Produit] ──→ [Panier]
    │                                                    │
    └──→ [Connexion] ←───────────────────────────────────┘
              │
              ↓
         [Inscription]
              │
              └──→ [Compte Client]

[Panier] ──→ [Paiement] ──→ [Confirmation]

[Admin Login] ──→ [Dashboard]
                    ├──→ [Gestion Produits]
                    ├──→ [Gestion Commandes]
                    └──→ [Gestion Utilisateurs]
```

**Interactions à inclure :**
- Menu dropdown (compte)
- Ajout/suppression d'articles au panier
- Navigation par onglets (admin)
- Ouverture modale (confirmation, ajout produit)

---

## Résumé des fichiers livrables

| Fichier | Contenu |
|---------|---------|
| `index.html` | Pages client (HTML/CSS/JS) |
| `admin.html` | Pages admin |
| `style.css` | Design system + styles globaux |
| `script.js` | Interactivité (panier, filtres, etc.) |
