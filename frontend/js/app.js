'use strict';

/**
 * Module principal — Gestion des Réservations de Salles
 * Stack : AngularJS 1.8 + angular-route
 */
angular.module('reservationApp', ['ngRoute'])

// ── Configuration des routes ──────────────────────────────────────────────────
.config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {
  $locationProvider.hashPrefix('!');

  $routeProvider
    .when('/calendrier', {
      templateUrl : 'views/calendrier.html',
      controller  : 'CalendrierCtrl',
      controllerAs: 'vm'
    })
    .when('/reservations', {
      templateUrl : 'views/reservations.html',
      controller  : 'ReservationsCtrl',
      controllerAs: 'vm'
    })
    .when('/clients', {
      templateUrl : 'views/clients.html',
      controller  : 'ClientsCtrl',
      controllerAs: 'vm'
    })
    .when('/statistiques', {
      templateUrl : 'views/statistiques.html',
      controller  : 'StatsCtrl',
      controllerAs: 'vm'
    })
    .otherwise({ redirectTo: '/calendrier' });
}])

// ── Constante API ─────────────────────────────────────────────────────────────
.constant('API_URL', 'http://localhost:3000/api')

// ── Filtre : libellé de salle ─────────────────────────────────────────────────
.filter('salleName', function () {
  return function (salle_id) {
    if (!salle_id) return '';
    var niveau = salle_id[0];
    var num    = salle_id[1];
    var niveauLabel;
    switch (niveau) {
      case '0': niveauLabel = 'RDC';     break;
      case '1': niveauLabel = '1er ét.'; break;
      case '2': niveauLabel = '2e ét.';  break;
      case '3': niveauLabel = '3e ét.';  break;
      default:  niveauLabel = 'N' + niveau;
    }
    var typeLabel = num === '1' ? 'Grande salle' : 'Petite salle ' + num;
    return typeLabel + ' — ' + niveauLabel + ' (Salle ' + salle_id + ')';
  };
})

// ── Filtre : libellé statut ────────────────────────────────────────────────────
.filter('statutLabel', function () {
  return function (statut) {
    var map = { reserve: 'Réservé', en_cours: 'En cours', termine: 'Terminé' };
    return map[statut] || statut;
  };
})

// ── Filtre : libellé niveau ────────────────────────────────────────────────────
.filter('niveauLabel', function () {
  return function (n) {
    return n === 0 ? 'Rez-de-chaussée' : n + 'e étage';
  };
});
