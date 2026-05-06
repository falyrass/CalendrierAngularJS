'use strict';

const express = require('express');

module.exports = function (db) {
  const router = express.Router();

  // GET /api/stats — tableau de bord global
  router.get('/', (_req, res) => {

    // 1. Nombre total de réservations par statut
    const parStatut = db.prepare(`
      SELECT statut, COUNT(*) as nb
      FROM reservations
      GROUP BY statut
    `).all();

    // 2. Taux d'occupation par salle (réservations terminées ou en cours)
    const occupationSalles = db.prepare(`
      SELECT r.salle_id,
             s.type   as salle_type,
             s.niveau,
             s.num_salle,
             COUNT(r.id) as nb_reservations,
             ROUND(SUM(
               (julianday(r.date_fin) - julianday(r.date_debut))
             ), 2) as jours_reserves
      FROM reservations r
      JOIN salles s ON s.id = r.salle_id
      GROUP BY r.salle_id
      ORDER BY jours_reserves DESC
    `).all();

    // 3. Réservations par mois (12 derniers mois)
    const parMois = db.prepare(`
      SELECT strftime('%Y-%m', date_debut) as mois,
             COUNT(*) as nb
      FROM reservations
      WHERE date_debut >= date('now', '-12 months')
      GROUP BY mois
      ORDER BY mois
    `).all();

    // 4. Top 10 clients (par nombre de réservations)
    const topClients = db.prepare(`
      SELECT c.id, c.nom, c.prenom, c.email,
             COUNT(r.id) as nb_reservations
      FROM clients c
      LEFT JOIN reservations r ON r.client_id = c.id
      GROUP BY c.id
      ORDER BY nb_reservations DESC
      LIMIT 10
    `).all();

    // 5. Totaux globaux
    const totaux = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM reservations)  as total_reservations,
        (SELECT COUNT(*) FROM clients)       as total_clients,
        (SELECT COUNT(*) FROM salles)        as total_salles
    `).get();

    res.json({ parStatut, occupationSalles, parMois, topClients, totaux });
  });

  return router;
};
