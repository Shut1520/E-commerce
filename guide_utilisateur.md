# Guide Utilisateur — StyleShop

Guide complet d'utilisation du site e-commerce **StyleShop**.

---

## Table des matières

1. [Accès au site](#1-accès-au-site)
2. [Comprendre les rôles](#2-comprendre-les-rôles)
3. [Identifiants de démonstration](#3-identifiants-de-démonstration)
4. [Inscription](#4-inscription)
5. [Connexion](#5-connexion)
6. [Navigation — Page d'accueil](#6-navigation--page-daccueil)
7. [Catalogue et recherche](#7-catalogue-et-recherche)
8. [Détail d'un produit](#8-détail-dun-produit)
9. [Panier](#9-panier)
10. [Paiement et commande](#10-paiement-et-commande)
11. [Confirmation de commande](#11-confirmation-de-commande)
12. [Espace client — Mon compte](#12-espace-client--mon-compte)
13. [Espace administrateur](#13-espace-administrateur)
14. [Déconnexion](#14-déconnexion)
15. [Problèmes courants](#15-problèmes-courants)

---

## 1. Accès au site

Le site est served via Flask sur :

```
http://localhost:5000
```

Pour démarrer le serveur :

```bash
cd E-commerce
python backend/app.py
```

Le serveur lance l'application Flask en mode debug sur le port 5000. La base de données SQLite est créée automatiquement au premier lancement (`backend/styleshop.db`).

---

## 2. Comprendre les rôles

| Rôle | Description | Accès |
|------|-------------|-------|
| **Client** | Utilisateur standard. Peut acheter, gérer son panier, voir ses commandes. | Catalogue, panier, paiement, son compte |
| **Administrateur** | Gère le site. Peut tout faire + gérer les produits, les commandes et voir les statistiques. | Tout ce qu'un client peut faire + dashboard admin, gestion produits, gestion commandes |

---

## 3. Identifiants de démonstration

Le site est pré-rempli avec des comptes de test et 12 produits.

### Compte Administrateur

| Champ | Valeur |
|-------|--------|
| Email | `admin@styleshop.fr` |
| Mot de passe | `admin123` |

→ Accès complet au dashboard admin, gestion des produits et des commandes.

### Compte Client

| Champ | Valeur |
|-------|--------|
| Email | `jean@email.com` |
| Mot de passe | `client123` |

→ Accès client standard avec 2 commandes déjà passées dans l'historique.

---

## 4. Inscription

**Page :** `connexion.html` → onglet **Inscription**

### Étapes

1. Accéder à la page de connexion via le lien **"Se connecter"** dans le header ou `http://localhost:5000/connexion.html`
2. Cliquer sur l'onglet **"Inscription"**
3. Remplir le formulaire :
   - **Prénom** (obligatoire)
   - **Nom** (obligatoire)
   - **Email** (obligatoire, doit être valide)
   - **Mot de passe** (minimum 6 caractères)
   - **Confirmer le mot de passe** (doit correspondre)
4. Cliquer sur **"Créer mon compte"**

### Comportement

- Si l'email est déjà utilisé → message d'erreur
- Si les mots de passe ne correspondent pas → message d'erreur côté client
- Si le mot de passe fait moins de 6 caractères → message d'erreur
- Si tout est valide → le compte est créé avec le rôle **"client"**, vous êtes connecté automatiquement et redirigé vers la page **Mon compte**

---

## 5. Connexion

**Page :** `connexion.html` → onglet **Connexion**

### Étapes

1. Accéder à `http://localhost:5000/connexion.html`
2. Rester sur l'onglet **"Connexion"** (onglet par défaut)
3. Remplir :
   - **Email**
   - **Mot de passe**
4. Cliquer sur **"Se connecter"**

### Comportement

- En cas de succès → redirigé vers `/compte.html`
- En cas d'erreur → message "Email ou mot de passe incorrect"
- La connexion est limitée à **10 tentatives par minute** (protection anti brute-force)
- Un jeton JWT est stocké en cookie HttpOnly (durée : 24h)
- Les informations utilisateur sont stockées dans le navigateur (`localStorage`)

---

## 6. Navigation — Page d'accueil

**Page :** `index.html` (accessible à l'adresse racine `http://localhost:5000`)

### Éléments de la page

| Élément | Description |
|---------|-------------|
| **Hero** | Section principale avec 4 cartes de produits flottantes (T-Shirt, Sneakers, Robe, Montre) cliquables |
| **Barre de recherche** | Champ de recherche en forme de pilule. Tapez un mot-clé et appuyez **Entrée** ou cliquez sur le bouton violet pour chercher |
| **Pills catégorielles** | 3 boutons : **Vêtements**, **Chaussures**, **Accessoires** — cliquez pour filtrer le catalogue |
| **Produits vedettes** | Grille de 4 produits mis en avant (T-Shirt, Jean, Sneakers, Casquette) |
| **Bouton "Voir tout"** | Redirige vers le catalogue complet |
| **Footer** | Liens utiles, informations légales |

### Actions disponibles

- **Rechercher un produit** → tapez un mot-clé dans la barre de recherche, le catalogue s'affiche avec les résultats filtrés
- **Filtrer par catégorie** → cliquez sur une pill (Vêtements, Chaussures, Accessoires)
- **Voir un produit** → cliquez sur une des cartes flottantes ou des produits vedettes
- **Aller au catalogue** → cliquez sur "Voir tout"

---

## 7. Catalogue et recherche

**Page :** `catalogue.html`

### Barre latérale de filtres (gauche)

| Filtre | Options | Description |
|--------|---------|-------------|
| **Catégorie** | Vêtements, Chaussures, Accessoires (cases à cocher) | Filtre par type de produit |
| **Prix** | Slider de 0 à 200 EUR | Définit un prix maximum |
| **Taille** | XS, S, M, L, XL (cases à cocher) | Filtre par taille disponible |

### Tri (au-dessus de la grille)

| Option | Ordre |
|--------|-------|
| Pertinence | Par défaut (par ID décroissant) |
| Prix croissant | Du moins cher au plus cher |
| Prix décroissant | Du plus cher au moins cher |
| Nouveautés | Par date de création décroissante |

### Étapes d'utilisation

1. **Filtrer par catégorie** : cochez une ou plusieurs catégories, cliquez sur **"Appliquer"**
2. **Filtrer par prix** : déplacez le slider, cliquez sur **"Appliquer"**
3. **Filtrer par taille** : cochez une ou plusieurs tailles, cliquez sur **"Appliquer"**
4. **Combiner des filtres** : appliquez plusieurs filtres en même temps
5. **Réinitialiser** : cliquez sur **"Réinitialiser"** pour effacer tous les filtres
6. **Trier** : sélectionnez une option dans le menu déroulant de tri
7. **Voir un produit** : cliquez sur une carte produit

### Chips de filtres actifs

Les filtres appliqués apparaissent au-dessus de la grille sous forme de **pills supprimables**. Cliquez sur la croix d'un pill pour retirer ce filtre.

### Paramètres d'URL

Le catalogue supporte les paramètres URL pour le partage de liens :
- `?categories=vetements,chaussures`
- `?cat=vetements`
- `?taille=M`
- `?prix_max=50`
- `?search=mot-clé`
- `?sort=prix_croissant`

---

## 8. Détail d'un produit

**Page :** `produit.html?id=N` (remplacer N par l'ID du produit)

### Éléments de la page

| Élément | Description |
|---------|-------------|
| **Fil d'Ariane** | Accueil > Catalogue > Catégorie > Nom du produit |
| **Galerie d'images** | Image principale + 3 miniatures cliquables |
| **Informations** | Nom, étoiles (notation), prix, description |
| **Sélecteur de taille** | Boutons de tailles (XS, S, M, L, XL pour les vêtements ; 38-43 pour les chaussures ; S, M, L pour les accessoires) |
| **Sélecteur de couleur** | Pastilles de couleurs (blanc, noir, bleu, rouge) |
| **Quantité** | Boutons +/- et champ numérique |
| **Bouton "Ajouter au panier"** | Ajoute le produit au panier avec la taille/couleur/quantité sélectionnées |
| **Bouton "Acheter maintenant"** | Ajoute au panier et redirige directement vers la page panier |
| **Badges de confiance** | Livraison gratuite dès 50 EUR, Retours 30 jours, Paiement sécurisé |

### Étapes d'achat

1. Sélectionnez une **taille** (obligatoire avant d'ajouter au panier)
2. Sélectionnez une **couleur** (optionnel)
3. Ajustez la **quantité** avec les boutons +/-
4. Cliquez sur **"Ajouter au panier"** pour continuer vos achats
5. Ou cliquez sur **"Acheter maintenant"** pour aller directement au panier

---

## 9. Panier

**Page :** `panier.html`

### Éléments de la page

| Élément | Description |
|---------|-------------|
| **Articles du panier** | Liste des produits ajoutés : image, nom, taille/couleur, prix unitaire, quantité (+/-), bouton de suppression |
| **État vide** | Si le panier est vide : icône, message "Votre panier est vide", bouton "Découvrir le catalogue" |
| **Résumé** | Sous-total, frais de livraison (gratuit si ≥ 50 EUR, sinon 4,90 EUR), Total |
| **Code promo** | Champ de saisie (non fonctionnel pour le moment — affiche un message d'information) |
| **Bouton "Passer la commande"** | Redirige vers la page de paiement |

### Étapes

1. **Modifier la quantité** : utilisez les boutons +/- à côté de chaque article
2. **Supprimer un article** : cliquez sur l'icône de corbeille
3. **Vérifier le résumé** : le sous-total et les frais de livraison sont calculés automatiquement
4. **Passer la commande** : cliquez sur **"Passer la commande"** pour accéder au paiement

### Règles de livraison

| Sous-total | Frais de livraison |
|------------|-------------------|
| < 50 EUR | 4,90 EUR |
| ≥ 50 EUR | Gratuit |

---

## 10. Paiement et commande

**Page :** `paiement.html`

### Formulaire de livraison

| Champ | Obligatoire |
|-------|------------|
| Prénom | Oui |
| Nom | Oui |
| Adresse | Oui |
| Ville | Oui |
| Code postal | Oui |

### Méthode de paiement

Deux options (sélection en forme de pilule) :
- **Carte bancaire** (par défaut)
- **Virement**

Si **Carte bancaire** est sélectionné, un formulaire de carte s'affiche :
- Numéro de carte
- Date d'expiration
- CVV

### Résumé de la commande (panneau droit)

Affiche dynamiquement les articles du panier, le sous-total, les frais de livraison, le total, et le bouton **"Payer X.XX EUR"**.

### Étapes

1. Remplissez le **formulaire de livraison** (prénom, nom, adresse, ville, code postal)
2. Choisissez la **méthode de paiement** (Carte bancaire ou Virement)
3. Si carte bancaire : remplissez les **informations de carte**
4. Vérifiez le **résumé de la commande** à droite
5. Cliquez sur **"Payer X.XX EUR"** pour confirmer la commande

### Comportement après paiement

- La commande est créée via l'API avec le statut **"en_attente"**
- Le stock des produits est décrémenté
- Le panier est vidé
- Vous êtes redirigé vers la page de **confirmation**

---

## 11. Confirmation de commande

**Page :** `confirmation.html`

### Éléments

- Icône de validation verte (cercle avec coche)
- Message : **"Commande confirmée !"**
- Numéro de commande (récupéré depuis le stockage local)
- Bouton **"Continuer mes achats"** → redirige vers le catalogue

---

## 12. Espace client — Mon compte

**Page :** `compte.html`

### Accès

- Réservé aux utilisateurs connectés (redirection vers `/connexion.html` si non connecté)
- Sidebar avec navigation : **Tableau de bord**, **Mon panier**, **Déconnexion**

### Éléments

| Élément | Description |
|---------|-------------|
| **Message de bienvenue** | Affiche le prénom et nom de l'utilisateur |
| **Email** | Adresse email du compte |
| **Lien admin** | Si l'utilisateur est administrateur, un lien vers `/admin/produits.html` apparaît |
| **Historique des commandes** | Tableau avec : numéro de commande, date, total, statut (avec badge coloré) |

### Codes couleur des statuts

| Statut | Couleur du badge |
|--------|-----------------|
| En attente | Jaune/orange |
| Préparation | Bleu |
| Expédiée | Violet |
| Livrée | Vert |
| Annulée | Rouge |

---

## 13. Espace administrateur

### Accès

Connectez-vous avec le compte admin (`admin@styleshop.fr` / `admin123`), puis accédez aux pages d'administration via le lien dans la sidebar de `/compte.html` ou directement via les URLs.

---

### 13.1 Dashboard admin

**Page :** `admin/dashboard.html`

#### Éléments

| Élément | Description |
|---------|-------------|
| **En-tête** | Logo "Style. Admin", email de l'admin, lien de déconnexion |
| **Sidebar** | Dashboard (actif), Produits, Commandes, Utilisateurs (placeholder), Voir le site |
| **KPIs (4 cartes)** | Ventes du mois, Commandes aujourd'hui, Nouvelles commandes, Clients total |
| **Graphiques** | Emplacements pour "Évolution des ventes (30 jours)" et "Répartition des ventes" (non encore implémentés) |

#### Données affichées (via `/api/commandes/admin/stats`)

- `total_ventes` : somme totale des ventes
- `total_commandes` : nombre total de commandes
- `total_clients` : nombre d'utilisateurs inscrits
- `total_produits` : nombre de produits en catalogue
- `commandes_recentes` : 5 dernières commandes

---

### 13.2 Gestion des produits

**Page :** `admin/produits.html`

#### Actions disponibles

| Action | Description |
|--------|-------------|
| **Voir la liste** | Tableau de tous les produits avec image, nom, catégorie, prix, stock |
| **Ajouter un produit** | Formulaire : nom (obligatoire), prix (obligatoire, > 0), description, stock (≥ 0), catégorie (vetements/chaussures/accessoires), URL image, tailles (JSON) |
| **Modifier un produit** | Modification partielle — seuls les champs fournis sont mis à jour |
| **Supprimer un produit** | Suppression définitive du produit |

#### Catégories valides

- `vetements`
- `chaussures`
- `accessoires`

#### Tailles par catégorie

| Catégorie | Tailles |
|-----------|---------|
| Vêtements | XS, S, M, L, XL |
| Chaussures | 38, 39, 40, 41, 42, 43 |
| Accessoires | S, M, L |

---

### 13.3 Gestion des commandes

**Page :** `admin/commandes.html`

#### Actions disponibles

| Action | Description |
|--------|-------------|
| **Voir toutes les commandes** | Liste de toutes les commandes de tous les clients |
| **Changer le statut** | Modifier le statut d'une commande via un sélecteur |

#### Statuts de commande

| Statut | Description |
|--------|-------------|
| `en_attente` | Commande reçue, en attente de traitement |
| `preparation` | Commande en cours de préparation |
| `expediee` | Commande expédiée |
| `livree` | Commande livrée |
| `annulee` | Commande annulée |

---

## 14. Déconnexion

### Étapes

1. Dans l'espace client (`compte.html`) : cliquez sur **"Déconnexion"** dans la sidebar
2. Dans l'espace admin (`admin/*.html`) : cliquez sur **"Déconnexion"** dans l'en-tête ou la sidebar

### Comportement

- Le jeton JWT est supprimé (cookie effacé)
- Les informations utilisateur sont supprimées du `localStorage`
- Vous êtes redirigé vers la page `/connexion.html`

---

## 15. Problèmes courants

| Problème | Cause | Solution |
|----------|-------|----------|
| Redirection vers `/connexion.html` | Session expirée ou non connecté | Reconnectez-vous |
| "Email ou mot de passe incorrect" | Identifiants erronés | Vérifiez vos identifiants (voir section 3) |
| Panier vide après rechargement | Non connecté | Connectez-vous pour que le panier soit sauvegardé |
| Erreur 403 sur une page admin | Compte non administrateur | Utilisez le compte admin (`admin@styleshop.fr`) |
| Code promo ne fonctionne pas | Fonctionnalité non implémentée | Le champ est un placeholder — le code promo n'est pas encore disponible |
| Graphiques dashboard admin vides | Fonctionnalité non implémentée | Les graphiques sont des emplacements statiques |

---

*Guide généré automatiquement — StyleShop E-commerce*
