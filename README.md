# Calendrier des Réservations - Hôtel

**Projet réalisé par :**
- **Nom :** RASAMIZANANY
- **Prénom :** Falimandimbisoa Luc
- **Mention :** Informatique
- **Niveau :** 5ème année
- **Matière :** AngularJS

---

Application de gestion de réservations de salles pour une infrastructure hôtelière. 
L'application permet de visualiser les disponibilités, de gérer les clients et de consulter des statistiques d'occupation.

## Architecture
- **Frontend** : AngularJS 1.8, architecture SPA, avec routage (`ngRoute`).
- **Backend** : Node.js avec Express.
- **Base de données** : SQLite (persistance locale via `better-sqlite3`).

## Pré-requis
- Node.js (v14+)
- npm
- Python 3 (pour le serveur statique de développement)

## Installation
1. Cloner le dépôt.
2. Installer les dépendances du backend :
   ```bash
   cd backend
   npm install
   ```

## Lancement
Pour lancer simultanément l'API et le client, utilisez le script à la racine :
```bash
./launch.sh
```

- **Backend API** : [http://localhost:3000](http://localhost:3000)
- **Frontend** : [http://localhost:8080](http://localhost:8080) (ou via le backend sur le port 3000)

## Structure du projet
- `/backend` : API REST, gestion de la base de données et des routes.
- `/frontend` : Code source client (HTML, CSS, AngularJS).
- `/db` : Fichier de base de données SQLite.
- `/docs` : (Optionnel) Documentation technique supplémentaire.
