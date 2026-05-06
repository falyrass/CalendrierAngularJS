'use strict';

angular.module('reservationApp')

.controller('ClientsCtrl', [
  'ClientService', 'ReservationService',
  function (ClientService, ReservationService) {
    var vm = this;

    vm.clients    = [];
    vm.chargement = false;
    vm.erreur     = null;
    vm.message    = null;
    vm.modeForm   = false;
    vm.enEdition  = false;
    vm.recherche  = '';
    vm.form       = {};
    vm.clientSelectionne   = null;
    vm.reservationsClient  = [];

    // ── Chargement ────────────────────────────────────────────────────────────
    vm.charger = function () {
      vm.chargement = true;
      ClientService.liste(vm.recherche)
        .then(function (r) { vm.clients = r.data; })
        .catch(function () { vm.erreur = 'Erreur de chargement'; })
        .finally(function () { vm.chargement = false; });
    };

    vm.charger();

    // ── Recherche ─────────────────────────────────────────────────────────────
    vm.chercher = function () { vm.charger(); };

    // ── Formulaire ────────────────────────────────────────────────────────────
    vm.nouveau = function () {
      vm.form      = {};
      vm.modeForm  = true;
      vm.enEdition = false;
      vm.erreur    = null;
      vm.message   = null;
    };

    vm.editer = function (client) {
      vm.form      = angular.copy(client);
      vm.modeForm  = true;
      vm.enEdition = true;
      vm.erreur    = null;
      vm.message   = null;
    };

    vm.annulerForm = function () {
      vm.modeForm = false;
      vm.form     = {};
    };

    vm.sauvegarder = function () {
      var p = vm.enEdition
        ? ClientService.modifier(vm.form.id, vm.form)
        : ClientService.creer(vm.form);

      p.then(function () {
          vm.message  = vm.enEdition ? 'Client modifié.' : 'Client créé.';
          vm.modeForm = false;
          vm.charger();
        })
        .catch(function (err) {
          vm.erreur = (err.data && err.data.erreur) || 'Erreur lors de la sauvegarde';
        });
    };

    // ── Supprimer ─────────────────────────────────────────────────────────────
    vm.supprimer = function (client) {
      if (!confirm('Supprimer ce client et toutes ses réservations ?')) return;
      ClientService.supprimer(client.id)
        .then(function () {
          vm.message = 'Client supprimé.';
          vm.charger();
        })
        .catch(function () { vm.erreur = 'Impossible de supprimer'; });
    };

    // ── Détail : voir les réservations d'un client ───────────────────────────
    vm.voirReservations = function (client) {
      vm.clientSelectionne = client;
      ReservationService.liste({ client_id: client.id })
        .then(function (r) { vm.reservationsClient = r.data; });
    };

    vm.fermerDetail = function () {
      vm.clientSelectionne  = null;
      vm.reservationsClient = [];
    };
  }
]);
