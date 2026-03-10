'use strict';

angular.module('reservationApp')

.controller('ReservationsCtrl', [
  '$scope', 'ReservationService', 'ClientService', 'SalleService',
  function ($scope, ReservationService, ClientService, SalleService) {
    var vm = this;

    vm.reservations = [];
    vm.salles       = [];
    vm.clients      = [];
    vm.chargement   = false;
    vm.erreur       = null;
    vm.message      = null;
    vm.modeForm     = false;      // true = afficher le formulaire
    vm.enEdition    = false;
    vm.filtreStatut = '';
    vm.recherche    = '';

    // Modèle du formulaire
    vm.form = {};

    // ── Chargement initial ────────────────────────────────────────────────────
    vm.charger = function () {
      vm.chargement = true;
      ReservationService.liste({})
        .then(function (r) { vm.reservations = r.data; })
        .catch(function () { vm.erreur = 'Erreur de chargement'; })
        .finally(function () { vm.chargement = false; });
    };

    SalleService.liste().then(function (r) { vm.salles = r.data; });
    ClientService.liste().then(function (r) { vm.clients = r.data; });
    vm.charger();

    // ── Filtrage ──────────────────────────────────────────────────────────────
    vm.reservationsFiltrees = function () {
      return vm.reservations.filter(function (r) {
        var matchStatut = !vm.filtreStatut || r.statut === vm.filtreStatut;
        var q = vm.recherche.toLowerCase();
        var matchRecherche = !q ||
          (r.nom   && r.nom.toLowerCase().indexOf(q)   > -1) ||
          (r.prenom && r.prenom.toLowerCase().indexOf(q) > -1) ||
          (r.salle_id && r.salle_id.indexOf(q) > -1);
        return matchStatut && matchRecherche;
      });
    };

    // ── Nouveau / Modifier ────────────────────────────────────────────────────
    vm.nouveau = function () {
      vm.form      = { statut: 'reserve' };
      vm.modeForm  = true;
      vm.enEdition = false;
      vm.erreur    = null;
      vm.message   = null;
    };

    vm.editer = function (reservation) {
      vm.form = angular.copy(reservation);
      // Convertir les dates ISO en objets Date pour les inputs datetime-local
      vm.form._debut = reservation.date_debut.replace(' ', 'T').substring(0, 16);
      vm.form._fin   = reservation.date_fin.replace(' ', 'T').substring(0, 16);
      vm.modeForm    = true;
      vm.enEdition   = true;
      vm.erreur      = null;
      vm.message     = null;
    };

    vm.annulerForm = function () {
      vm.modeForm = false;
      vm.form     = {};
    };

    // ── Sauvegarde ────────────────────────────────────────────────────────────
    vm.sauvegarder = function () {
      if (!vm.form._debut || !vm.form._fin) {
        vm.erreur = 'Les dates sont obligatoires.';
        return;
      }
      var payload = {
        client_id  : vm.form.client_id,
        salle_id   : vm.form.salle_id,
        date_debut : vm.form._debut + ':00',
        date_fin   : vm.form._fin   + ':00',
        statut     : vm.form.statut || 'reserve',
        motif      : vm.form.motif || null
      };

      var promesse = vm.enEdition
        ? ReservationService.modifier(vm.form.id, payload)
        : ReservationService.creer(payload);

      promesse
        .then(function () {
          vm.message = vm.enEdition ? 'Réservation modifiée.' : 'Réservation créée.';
          vm.modeForm = false;
          vm.charger();
        })
        .catch(function (err) {
          vm.erreur = (err.data && err.data.erreur) || 'Erreur lors de la sauvegarde';
        });
    };

    // ── Changer statut ────────────────────────────────────────────────────────
    vm.changerStatut = function (reservation, statut) {
      ReservationService.changerStatut(reservation.id, statut)
        .then(function () {
          reservation.statut = statut;
          vm.message = 'Statut mis à jour.';
        })
        .catch(function () { vm.erreur = 'Impossible de modifier le statut'; });
    };

    // ── Supprimer ─────────────────────────────────────────────────────────────
    vm.supprimer = function (reservation) {
      if (!confirm('Supprimer définitivement cette réservation ?')) return;
      ReservationService.supprimer(reservation.id)
        .then(function () {
          vm.message = 'Réservation supprimée.';
          vm.charger();
        })
        .catch(function () { vm.erreur = 'Impossible de supprimer'; });
    };
  }
]);
