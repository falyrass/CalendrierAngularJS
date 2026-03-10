'use strict';

angular.module('reservationApp')

.factory('SalleService', ['$http', 'API_URL', function ($http, API_URL) {
  var base = API_URL + '/salles';
  return {
    liste : function () { return $http.get(base); },
    detail: function (id) { return $http.get(base + '/' + id); }
  };
}]);
