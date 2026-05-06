'use strict';

angular.module('reservationApp')

.factory('ReservationService', ['$http', 'API_URL', function ($http, API_URL) {
  var base = API_URL + '/reservations';
  return {
    liste: function (filtres) {
      return $http.get(base, { params: filtres || {} });
    },
    detail: function (id) {
      return $http.get(base + '/' + id);
    },
    creer: function (data) {
      return $http.post(base, data);
    },
    modifier: function (id, data) {
      return $http.put(base + '/' + id, data);
    },
    changerStatut: function (id, statut) {
      return $http.patch(base + '/' + id + '/statut', { statut: statut });
    },
    supprimer: function (id) {
      return $http.delete(base + '/' + id);
    }
  };
}]);
