'use strict';

const express = require('express');

module.exports = function (db) {
  const router = express.Router();

  // ── Helpers ──────────────────────────────────────────────────────────────────

  /**
   * Vérifie si une salle est déjà réservée sur la période demandée.
   * Exclut optionnellement une réservation (pour les mises à jour).
   */
  function chevauchement(salle_id, date_debut, date_fin, excludeId) {
    let sql = `
      SELECT id FROM reservations
      WHERE salle_id = ?
        AND date_debut < ?
        AND date_fin   > ?
    `;
    const params = [salle_id, date_fin, date_debut];
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    return db.prepare(sql).get(...params);
  }

  // ── GET /api/reservations ────────────────────────────────────────────────────
  // Paramètres optionnels : ?salle_id= &client_id= &statut= &from= &to=
  router.get('/', (req, res) => {
    let sql = `
      SELECT r.*, c.nom, c.prenom, c.telephone, c.email,
             s.type as salle_type, s.niveau, s.num_salle
      FROM reservations r
      JOIN clients c ON c.id = r.client_id
      JOIN salles  s ON s.id = r.salle_id
      WHERE 1=1
    `;
    const params = [];

    if (req.query.salle_id) { sql += ' AND r.salle_id = ?';   params.push(req.query.salle_id); }
    if (req.query.client_id){ sql += ' AND r.client_id = ?';  params.push(req.query.client_id); }
    if (req.query.statut)   { sql += ' AND r.statut = ?';     params.push(req.query.statut); }
    if (req.query.from)     { sql += ' AND r.date_fin >= ?';  params.push(req.query.from); }
    if (req.query.to)       { sql += ' AND r.date_debut <= ?';params.push(req.query.to); }

    sql += ' ORDER BY r.date_debut';

    const rows = db.prepare(sql).all(...params);
    res.json(rows);
  });

  // ── GET /api/reservations/:id ────────────────────────────────────────────────
  router.get('/:id', (req, res) => {
    const r = db.prepare(`
      SELECT r.*, c.nom, c.prenom, c.telephone, c.email,
             s.type as salle_type, s.niveau, s.num_salle
      FROM reservations r
      JOIN clients c ON c.id = r.client_id
      JOIN salles  s ON s.id = r.salle_id
      WHERE r.id = ?
    `).get(req.params.id);
    if (!r) return res.status(404).json({ erreur: 'Réservation introuvable' });
    res.json(r);
  });

  // ── POST /api/reservations ───────────────────────────────────────────────────
  router.post('/', (req, res) => {
    const { client_id, salle_id, date_debut, date_fin, motif } = req.body;

    if (!client_id || !salle_id || !date_debut || !date_fin) {
      return res.status(400).json({ erreur: 'Champs obligatoires manquants' });
    }
    if (new Date(date_fin) <= new Date(date_debut)) {
      return res.status(400).json({ erreur: 'La date de fin doit être après la date de début' });
    }

    const conflit = chevauchement(salle_id, date_debut, date_fin, null);
    if (conflit) {
      return res.status(409).json({ erreur: 'La salle est déjà réservée sur cette période' });
    }

    const result = db.prepare(`
      INSERT INTO reservations (client_id, salle_id, date_debut, date_fin, statut, motif)
      VALUES (?, ?, ?, ?, 'reserve', ?)
    `).run(client_id, salle_id, date_debut, date_fin, motif || null);

    const r = db.prepare('SELECT * FROM reservations WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(r);
  });

  // ── PUT /api/reservations/:id ────────────────────────────────────────────────
  router.put('/:id', (req, res) => {
    const { client_id, salle_id, date_debut, date_fin, statut, motif } = req.body;

    const exists = db.prepare('SELECT id FROM reservations WHERE id = ?').get(req.params.id);
    if (!exists) return res.status(404).json({ erreur: 'Réservation introuvable' });

    if (new Date(date_fin) <= new Date(date_debut)) {
      return res.status(400).json({ erreur: 'La date de fin doit être après la date de début' });
    }

    const conflit = chevauchement(salle_id, date_debut, date_fin, req.params.id);
    if (conflit) {
      return res.status(409).json({ erreur: 'La salle est déjà réservée sur cette période' });
    }

    db.prepare(`
      UPDATE reservations
      SET client_id=?, salle_id=?, date_debut=?, date_fin=?, statut=?, motif=?
      WHERE id=?
    `).run(client_id, salle_id, date_debut, date_fin, statut, motif || null, req.params.id);

    const r = db.prepare('SELECT * FROM reservations WHERE id = ?').get(req.params.id);
    res.json(r);
  });

  // ── PATCH /api/reservations/:id/statut ──────────────────────────────────────
  router.patch('/:id/statut', (req, res) => {
    const { statut } = req.body;
    const valides = ['reserve', 'en_cours', 'termine'];
    if (!valides.includes(statut)) {
      return res.status(400).json({ erreur: 'Statut invalide' });
    }
    const exists = db.prepare('SELECT id FROM reservations WHERE id = ?').get(req.params.id);
    if (!exists) return res.status(404).json({ erreur: 'Réservation introuvable' });

    db.prepare('UPDATE reservations SET statut=? WHERE id=?').run(statut, req.params.id);
    res.json({ id: req.params.id, statut });
  });

  // ── DELETE /api/reservations/:id ─────────────────────────────────────────────
  router.delete('/:id', (req, res) => {
    const exists = db.prepare('SELECT id FROM reservations WHERE id = ?').get(req.params.id);
    if (!exists) return res.status(404).json({ erreur: 'Réservation introuvable' });
    db.prepare('DELETE FROM reservations WHERE id = ?').run(req.params.id);
    res.json({ message: 'Réservation supprimée' });
  });

  return router;
};
