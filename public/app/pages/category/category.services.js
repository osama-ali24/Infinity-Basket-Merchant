/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
  angular.module('merchantCategory').service('categoryServices', ['$q', 'apiService', function($q, apiService) {

    var confServices = {};
    var getCategories = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/categories/list/" + parameters.offset + "/" + parameters.limit;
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

    var getCategoriesList = function(parameters) {
          var deferred = $q.defer();
          var text = "merchant/categories/list";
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


    var editCategory = function(parameters) {
        var deferred = $q.defer();
        var text = parameters.serviceUrl;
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

    var uploadCategoryImage = function (parameters) {
        var deferred = $q.defer();
        apiService.upload(parameters.language+'/categories/uploadImage', parameters.file).then(function (response) {
                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
            },
            function (response) {
                deferred.reject(response);
            });
        return deferred.promise;
    };

    confServices.getCategories = getCategories;
    confServices.editCategory = editCategory;
    confServices.uploadCategoryImage = uploadCategoryImage;
    confServices.getCategoriesList = getCategoriesList;
    return confServices;

  }]);
})();
