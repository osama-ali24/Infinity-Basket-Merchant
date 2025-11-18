(function () {
    angular.module('merchantReset').service('resetService', ['$q', 'apiService', function ($q, apiService) {

        var loginService = {};
		var resetPassword = function(parameters) {
	          var deferred = $q.defer();
	          var text = "merchant/reset/password";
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
	    
	    loginService.resetPassword = resetPassword;
        return loginService;

    }]);
})();
