'use strict';

angular.module('reservationApp')

.factory('ClientService', ['$http', 'API_URL', function ($http, API_URL) {
  var base = API_URL + '/clients';
  return {
    liste  : function (search) { return $http.get(base, { params: { search: search || '' } }); },
    detail : function (id)     { return $http.get(base + '/' + id); },
    creer  : function (data)   { return $http.post(base, data); },
    modifier: function (id, d) { return $http.put(base + '/' + id, d); },
    supprimer: function (id)   { return $http.delete(base + '/' + id); }
  };
}]);
