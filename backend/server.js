'use strict';

const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const Database = require('better-sqlite3');

// ── Base de données ────────────────────────────────────────────────────────────
const DB_PATH = path.join(__dirname, '..', 'db', 'reservations.db');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Peupler la table salles si vide
const nbSalles = db.prepare('SELECT COUNT(*) as n FROM salles').get().n;
if (nbSalles === 0) {
  const insert = db.prepare(
    'INSERT INTO salles (id, niveau, num_salle, type) VALUES (?, ?, ?, ?)'
  );
  const seed = db.transaction(() => {
    for (let niveau = 0; niveau <= 3; niveau++) {
      for (let num = 1; num <= 4; num++) {
        const id   = String(niveau) + String(num);
        const type = num === 1 ? 'grande' : 'petite';
        insert.run(id, niveau, num, type);
      }
    }
  });
  seed();
  console.log('✔  Table salles peuplée (16 salles)');
}

// ── Application Express ────────────────────────────────────────────────────────
const app = express();

app.use(cors());
app.use(express.json());

// Servir le frontend statique
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── Routes API ─────────────────────────────────────────────────────────────────
app.use('/api/salles',       require('./routes/salles')(db));
app.use('/api/clients',      require('./routes/clients')(db));
app.use('/api/reservations', require('./routes/reservations')(db));
app.use('/api/stats',        require('./routes/stats')(db));

// ── Fallback : renvoyer index.html pour AngularJS (SPA) ───────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ── Démarrage ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✔  Serveur démarré sur http://localhost:${PORT}`);
});
