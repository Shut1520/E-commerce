# AGENTS.md — Guide pour agents OpenCode

## Commandes

```bash
# Démarrer le serveur (frontend + backend)
python backend/app.py

# Le site sera disponible sur http://localhost:5000
# Pas de build, pas de linter, pas de tests — le projet n'en a pas
```

## Architecture

- **Frontend** : pages HTML statiques + `css/style.css` + `css/variables.css` + `js/script.js` (vanilla, aucun framework)
- **Icônes** : Lucide Icons (CDN, SVG, `lucide.createIcons()` au chargement). Pattern : `<i data-lucide="nom"></i>`
- **Backend** : Flask (Python) + SQLAlchemy + SQLite, port 5000, debug activé
- **Base de données** : `backend/styleshop.db` (SQLite, commitée dans le dépôt)
- **Flask** sert les fichiers statiques ET l'API. Toutes les routes non-API retournent `index.html` (comportement SPA-like)

## Design System

Le design utilise un systeme de tokens CSS dans `css/variables.css`, importe par `css/style.css`.

### Principes clés (Documentation/DESIGN (1).md)

- **Canvas blanc** (#f2f4f5) avec cartes blanches flottantes
- **Un seul accent saturé** : violet #5433eb (mot-wordmark + bouton search)
- **Border radius** : 28px pour les cartes, 9999px pour pills/inputs/boutons
- **Ombres dual-layer** sur les cartes (pas de bordures)
- **Typographie** : Inter (substitute de GT Standard), tracking négatif serré, poids 400 uniquement
- **Pill shapes** partout : search bar, category chips, boutons, inputs
- **Densité compacte** : 12px gaps, 64px entre sections

### Tokens principaux

| Token | Valeur | Usage |
|-------|--------|-------|
| `--color-canvas-mist` | #f2f4f5 | Fond de page |
| `--color-shop-violet` | #5433eb | Accent unique |
| `--color-ink-black` | #000000 | Texte, boutons, logo |
| `--color-faint-border` | #ebebeb | Bordures hairline |
| `--color-muted-gray` | #787574 | Texte secondaire |
| `--radius-cards` | 28px | Cartes produits |
| `--radius-chips` | 9999px | Pills, boutons, inputs |
| `--shadow-card` | dual-layer | Élévation cartes |
| `--shadow-violet` | violet teinté | Bouton search |

## Modèle de domaine

Noms en français dans la base et l'API :
- `User` → `nom`, `prenom`, `role` (`admin` | `client`)
- `Product` → `nom`, `prix`, `stock`, `categorie` (`vetements` | `chaussures` | `accessoires`), `image_url` (chemin image)
- `Order` → `statut` (`en_attente` | `preparation` | `expediee` | `livree` | `annulee`)
- `CartItem` → `taille`, `couleur`

## Routes API

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion (retourne JWT) |
| GET | `/api/auth/me` | Profil utilisateur (JWT requis) |
| GET | `/api/produits` | Liste produits (filtres: `categorie`, `prix_max`, `search`, `sort`) |
| GET/POST/PUT/DELETE | `/api/produits/<id>` | CRUD produit (POST/PUT/DELETE = admin) |
| GET/POST | `/api/panier` | Panier utilisateur (JWT requis) |
| PUT/DELETE | `/api/panier/<id>` | Modifier/supprimer un article |
| GET/POST | `/api/commandes` | Commandes (GET admin = toutes, client = les siennes) |
| PUT | `/api/commandes/<id>/statut` | Changer statut (admin) |
| GET | `/api/commandes/admin/stats` | KPIs dashboard admin |

## Authentification

- JWT via `flask-jwt-extended`, expiration 24h
- Header : `Authorization: Bearer <token>`
- Admin vérifié via `User.role == 'admin'`
- Credentials de démo (seed automatique) :
  - Admin : `admin@styleshop.fr` / `admin123`
  - Client : `jean@email.com` / `client123`

## Pièges importants

- **Pas de `.gitignore`** — `backend/styleshop.db`, `__pycache__/`, etc. sont commités
- **Seed automatique** — `seed_data()` s'exécute à chaque démarrage si la table `users` est vide
- **Images produits** — Vraies images dans `img/`, chemins stockés en `image_url` (ex: `/img/t-shirt_blanc.jpg`)
- **Pas de tests, lint, ni typecheck** — Aucune commande de vérification disponible
- **Frontend uni-fichier** — Tout le JS est dans `js/script.js`, CSS dans `css/style.css` + `css/variables.css`
- **SQLAlchemy** — `db.create_all()` au démarrage, pas de système de migrations
- **Logo** — Utilise `Style.` (point violet) au lieu de `StyleShop`
- **Footer sombre** — Fond noir (#000000), pas de bleu

## Pages frontend

| Fichier | Rôle |
|---------|------|
| `index.html` | Accueil (hero flottant, search pill, category pills) |
| `catalogue.html` | Liste produits avec filtres latéraux |
| `produit.html` | Détail produit (`?id=N`) |
| `panier.html` | Panier d'achat |
| `paiement.html` | Paiement |
| `compte.html` | Compte client |
| `connexion.html` | Connexion / Inscription |
| `confirmation.html` | Confirmation de commande |
| `admin/dashboard.html` | Dashboard admin (KPIs) |
| `admin/produits.html` | Gestion produits admin |
| `admin/commandes.html` | Gestion commandes admin |

## Références design

- `Documentation/DESIGN (1).md` — Spécification complète du design system
- `Documentation/variables.css` — Tokens CSS prêts à l'emploi
- `Documentation/details_projet.md` — Wireframes et maquettes originales
