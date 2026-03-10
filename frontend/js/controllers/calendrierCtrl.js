'use strict';

angular.module('reservationApp')

.controller('CalendrierCtrl', [
  '$scope', 'ReservationService', 'SalleService', '$filter',
  function ($scope, ReservationService, SalleService, $filter) {
    var vm = this;

    // ── État ──────────────────────────────────────────────────────────────────
    vm.vue          = 'jour';    // 'jour', 'semaine', 'mois'
    vm.dateRef      = new Date();
    vm.dateRef.setHours(0, 0, 0, 0);
    vm.reservations = [];
    vm.salles       = [];
    vm.chargement   = false;
    vm.erreur       = null;

    // ── Chargement des salles ─────────────────────────────────────────────────
    SalleService.liste().then(function (r) { vm.salles = r.data; });

    // ── Navigation ────────────────────────────────────────────────────────────
    vm.precedent = function () { vm.deplacer(-1); };
    vm.suivant   = function () { vm.deplacer(1);  };
    vm.aujourd_hui = function () {
      vm.dateRef = new Date();
      vm.dateRef.setHours(0, 0, 0, 0);
      vm.charger();
    };

    vm.deplacer = function (delta) {
      var d = new Date(vm.dateRef);
      if (vm.vue === 'jour')    { d.setDate(d.getDate() + delta); }
      else if (vm.vue === 'semaine') { d.setDate(d.getDate() + delta * 7); }
      else                      { d.setMonth(d.getMonth() + delta); }
      vm.dateRef = d;
      vm.charger();
    };

    vm.changerVue = function (vue) {
      vm.vue = vue;
      vm.charger();
    };

    // ── Plage de dates selon la vue ───────────────────────────────────────────
    vm.plage = function () {
      var from, to, d = new Date(vm.dateRef);
      if (vm.vue === 'jour') {
        from = _isoDate(d);
        to   = _isoDate(d);
      } else if (vm.vue === 'semaine') {
        var lundi = _lundiDeLaSemaine(d);
        var dimanche = new Date(lundi);
        dimanche.setDate(lundi.getDate() + 6);
        from = _isoDate(lundi);
        to   = _isoDate(dimanche);
      } else { // mois
        from = _isoDate(new Date(d.getFullYear(), d.getMonth(), 1));
        to   = _isoDate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
      }
      return { from: from, to: to };
    };

    // ── Titre affiché ─────────────────────────────────────────────────────────
    vm.titre = function () {
      var d = vm.dateRef;
      var moisFr = ['Janvier','Février','Mars','Avril','Mai','Juin',
                    'Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
      if (vm.vue === 'jour') {
        var jours = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
        return jours[d.getDay()] + ' ' + d.getDate() + ' ' + moisFr[d.getMonth()] + ' ' + d.getFullYear();
      } else if (vm.vue === 'semaine') {
        var lundi = _lundiDeLaSemaine(d);
        var dim   = new Date(lundi); dim.setDate(lundi.getDate() + 6);
        return lundi.getDate() + ' – ' + dim.getDate() + ' ' + moisFr[dim.getMonth()] + ' ' + dim.getFullYear();
      } else {
        return moisFr[d.getMonth()] + ' ' + d.getFullYear();
      }
    };

    // ── Chargement des réservations ───────────────────────────────────────────
    vm.charger = function () {
      vm.chargement = true;
      vm.erreur     = null;
      var p = vm.plage();
      ReservationService.liste({ from: p.from + 'T00:00:00', to: p.to + 'T23:59:59' })
        .then(function (r) {
          vm.reservations = r.data;
          vm.construireVue();
        })
        .catch(function () { vm.erreur = 'Erreur de chargement des réservations'; })
        .finally(function () { vm.chargement = false; });
    };

    // ── Construction des structures de vue ────────────────────────────────────
    vm.construireVue = function () {
      if (vm.vue === 'jour')    { vm.vueJour    = _construireJour(vm.dateRef, vm.reservations, vm.salles); }
      if (vm.vue === 'semaine') { vm.vueSemaine = _construireSemaine(vm.dateRef, vm.reservations); }
      if (vm.vue === 'mois')    { vm.vueMois    = _construireMois(vm.dateRef, vm.reservations); }
    };

    // ── Couleur selon statut ──────────────────────────────────────────────────
    vm.couleurStatut = function (statut) {
      var c = { reserve: '#3498db', en_cours: '#e67e22', termine: '#95a5a6' };
      return c[statut] || '#bdc3c7';
    };

    vm.classeStatut = function (statut) {
      var c = { reserve: 'badge-reserve', en_cours: 'badge-encours', termine: 'badge-termine' };
      return c[statut] || '';
    };

    // ── Initialisation ────────────────────────────────────────────────────────
    vm.charger();

    // ── Helpers privés ────────────────────────────────────────────────────────
    function _isoDate(d) {
      var yy = d.getFullYear();
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      var dd = String(d.getDate()).padStart(2, '0');
      return yy + '-' + mm + '-' + dd;
    }

    function _lundiDeLaSemaine(d) {
      var lundi = new Date(d);
      var jour  = lundi.getDay(); // 0=dim
      var diff  = (jour === 0) ? -6 : 1 - jour;
      lundi.setDate(lundi.getDate() + diff);
      lundi.setHours(0, 0, 0, 0);
      return lundi;
    }

    function _construireJour(dateRef, reservations, salles) {
      var dateStr = _isoDate(dateRef);
      var parSalle = {};
      salles.forEach(function (s) { parSalle[s.id] = []; });

      reservations.forEach(function (r) {
        if (parSalle[r.salle_id]) {
          parSalle[r.salle_id].push(r);
        }
      });

      return {
        date : dateStr,
        salles: salles.map(function (s) {
          return { salle: s, reservations: parSalle[s.id] || [] };
        })
      };
    }

    function _construireSemaine(dateRef, reservations) {
      var lundi = _lundiDeLaSemaine(dateRef);
      var jours = [];
      for (var i = 0; i < 7; i++) {
        var jour = new Date(lundi);
        jour.setDate(lundi.getDate() + i);
        var dateStr = _isoDate(jour);
        var resJour = reservations.filter(function (r) {
          var deb = r.date_debut.substring(0, 10);
          var fin = r.date_fin.substring(0, 10);
          return deb <= dateStr && fin >= dateStr;
        });
        jours.push({ date: dateStr, dateObj: jour, reservations: resJour });
      }
      return { jours: jours };
    }

    function _construireMois(dateRef, reservations) {
      var annee = dateRef.getFullYear();
      var mois  = dateRef.getMonth();
      var premier = new Date(annee, mois, 1);
      var dernier = new Date(annee, mois + 1, 0);
      var semaines = [];
      var cursor   = _lundiDeLaSemaine(premier);

      while (cursor <= dernier) {
        var semaine = [];
        for (var i = 0; i < 7; i++) {
          var jour = new Date(cursor);
          jour.setDate(cursor.getDate() + i);
          var dateStr = _isoDate(jour);
          var dansLeMois = jour.getMonth() === mois;
          var resJour = dansLeMois ? reservations.filter(function (r) {
            var deb = r.date_debut.substring(0, 10);
            var fin = r.date_fin.substring(0, 10);
            return deb <= dateStr && fin >= dateStr;
          }) : [];
          semaine.push({ date: dateStr, dateObj: new Date(jour), dansLeMois: dansLeMois, reservations: resJour });
        }
        semaines.push(semaine);
        cursor.setDate(cursor.getDate() + 7);
      }
      return { semaines: semaines };
    }
  }
]);
