#!/bin/bash

# Script pour lancer les deux serveurs (Backend API et Frontend Static)

# Arret automatique des processus fils lors d'un CTRL+C
trap "kill 0" EXIT

echo "--- Démarrage des serveurs du projet Calendrier ---"

# 1. Lancement du Backend (API Node.js + SQLite) sur le port 3000
echo "[Backend] Lancement sur http://localhost:3000..."
cd "$(dirname "$0")/backend" || exit
npm run dev &

# 2. Lancement du Frontend (Serveur statique) sur le port 8080
# Note: Le backend sert aussi le frontend, mais l'utilisation d'un serveur dédié 
# permet un développement plus flexible (ex: live-reload).
echo "[Frontend] Lancement sur http://localhost:8080..."
cd "../frontend" || exit
python3 -m http.server 8080 &

echo "--- Serveurs opérationnels ---"
wait
