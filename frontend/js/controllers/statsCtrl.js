'use strict';

angular.module('reservationApp')

.controller('StatsCtrl', [
  'StatsService',
  function (StatsService) {
    var vm = this;

    vm.stats      = null;
    vm.chargement = false;
    vm.erreur     = null;

    // Computed helpers
    vm.totalReservations = 0;
    vm.nbReserve   = 0;
    vm.nbEnCours   = 0;
    vm.nbTermine   = 0;

    vm.charger = function () {
      vm.chargement = true;
      StatsService.get()
        .then(function (r) {
          vm.stats = r.data;

          // Extraire totaux par statut
          vm.nbReserve = vm.nbEnCours = vm.nbTermine = 0;
          r.data.parStatut.forEach(function (s) {
            if (s.statut === 'reserve')   vm.nbReserve  = s.nb;
            if (s.statut === 'en_cours')  vm.nbEnCours  = s.nb;
            if (s.statut === 'termine')   vm.nbTermine  = s.nb;
          });
          vm.totalReservations = vm.stats.totaux.total_reservations;

          // Préparer les barres de graphique occupation
          vm.maxJours = 0;
          r.data.occupationSalles.forEach(function (s) {
            if (s.jours_reserves > vm.maxJours) vm.maxJours = s.jours_reserves;
          });

          // Préparer graphique réservations par mois
          vm.maxMois = 0;
          r.data.parMois.forEach(function (m) {
            if (m.nb > vm.maxMois) vm.maxMois = m.nb;
          });
        })
        .catch(function () { vm.erreur = 'Erreur de chargement des statistiques'; })
        .finally(function () { vm.chargement = false; });
    };

    vm.largeurBarre = function (valeur, max) {
      if (!max || max === 0) return 0;
      return Math.round((valeur / max) * 100);
    };

    vm.couleurNiveau = function (niveau) {
      var c = ['#3498db', '#2ecc71', '#e67e22', '#9b59b6'];
      return c[niveau] || '#bdc3c7';
    };

    vm.charger();
  }
]);
