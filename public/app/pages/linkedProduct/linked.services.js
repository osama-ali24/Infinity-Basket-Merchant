/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
  angular.module('merchantLinked').service('linkedProductServices', ['$q', 'apiService', function($q, apiService) {

    var confServices = {};
    var getLinkedProducts = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/categories/linked/products/"+parameters.categoryId+"/" + parameters.offset + "/" + parameters.limit;
        apiService.get(text, parameters).then(function(response) {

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

    var getLinkedProductById = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/products/fetch/"+parameters;
        apiService.get(text, parameters).then(function(response) {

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
      var getCategories = function(parameter) {
          var deferred = $q.defer();
          var text = "merchant/categories/list/0/10000";
          apiService.create(text).then(function(response) {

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

    confServices.getLinkedProducts = getLinkedProducts;
    confServices.getLinkedProductById = getLinkedProductById;
    confServices.getCategories = getCategories;
    return confServices;

  }]);
})();
