'use strict';

const express = require('express');

module.exports = function (db) {
  const router = express.Router();

  // GET /api/salles — liste toutes les salles
  router.get('/', (_req, res) => {
    const salles = db.prepare(
      'SELECT id, niveau, num_salle, type FROM salles ORDER BY id'
    ).all();
    res.json(salles);
  });

  // GET /api/salles/:id — détail d'une salle
  router.get('/:id', (req, res) => {
    const salle = db.prepare('SELECT * FROM salles WHERE id = ?').get(req.params.id);
    if (!salle) return res.status(404).json({ erreur: 'Salle introuvable' });
    res.json(salle);
  });

  return router;
};
