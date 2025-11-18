(function () {
    angular.module('merchantForgot').service('forgotService', ['$q', 'apiService', function ($q, apiService) {

        var loginService = {};
		var forgotPassword = function(parameters) {
	          var deferred = $q.defer();
	          var text = "merchant/forget/password";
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
	    
	    loginService.forgotPassword = forgotPassword;
        return loginService;

    }]);
})();
