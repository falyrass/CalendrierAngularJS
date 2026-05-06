'use strict';

const express = require('express');

module.exports = function (db) {
  const router = express.Router();

  // GET /api/clients — liste tous les clients (optionnel: ?search=)
  router.get('/', (req, res) => {
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const clients = db.prepare(
      `SELECT * FROM clients
       WHERE nom LIKE ? OR prenom LIKE ? OR email LIKE ?
       ORDER BY nom, prenom`
    ).all(search, search, search);
    res.json(clients);
  });

  // GET /api/clients/:id — détail d'un client
  router.get('/:id', (req, res) => {
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    if (!client) return res.status(404).json({ erreur: 'Client introuvable' });
    res.json(client);
  });

  // POST /api/clients — créer un client
  router.post('/', (req, res) => {
    const { nom, prenom, adresse, telephone, email } = req.body;
    if (!nom || !prenom) {
      return res.status(400).json({ erreur: 'Nom et prénom obligatoires' });
    }
    const result = db.prepare(
      `INSERT INTO clients (nom, prenom, adresse, telephone, email)
       VALUES (?, ?, ?, ?, ?)`
    ).run(nom.trim(), prenom.trim(), adresse || null, telephone || null, email || null);
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(client);
  });

  // PUT /api/clients/:id — modifier un client
  router.put('/:id', (req, res) => {
    const { nom, prenom, adresse, telephone, email } = req.body;
    if (!nom || !prenom) {
      return res.status(400).json({ erreur: 'Nom et prénom obligatoires' });
    }
    const exists = db.prepare('SELECT id FROM clients WHERE id = ?').get(req.params.id);
    if (!exists) return res.status(404).json({ erreur: 'Client introuvable' });

    db.prepare(
      `UPDATE clients SET nom=?, prenom=?, adresse=?, telephone=?, email=?
       WHERE id=?`
    ).run(nom.trim(), prenom.trim(), adresse || null, telephone || null, email || null, req.params.id);

    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
    res.json(client);
  });

  // DELETE /api/clients/:id — supprimer un client
  router.delete('/:id', (req, res) => {
    const exists = db.prepare('SELECT id FROM clients WHERE id = ?').get(req.params.id);
    if (!exists) return res.status(404).json({ erreur: 'Client introuvable' });
    db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
    res.json({ message: 'Client supprimé' });
  });

  return router;
};
