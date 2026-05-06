'use strict';

angular.module('reservationApp')

.factory('StatsService', ['$http', 'API_URL', function ($http, API_URL) {
  return {
    get: function () { return $http.get(API_URL + '/stats'); }
  };
}]);
