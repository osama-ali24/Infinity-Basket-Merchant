/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
  angular.module('merchantStatement').service('statementServices', ['$q', 'apiService', function($q, apiService) {

    var confServices = {};
      var getStatements = function(parameters) {
          var deferred = $q.defer();
          var text = "merchant/monthly/statement/" + parameters.offset + "/" + parameters.limit;
          apiService.create(text, parameters).then(function(response) {

                  if (response)
                      deferred.resolve(response);
                  else
                      deferred.reject("Something went wrong while processing your request. Please Contact Administrator.");
              },
              function(response) {
                  deferred.reject(response);
              });
          return deferred.promise;
      };

      confServices.getStatements = getStatements;

    return confServices;

  }]);
})();
