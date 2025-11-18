(function () {
    angular.module('merchantSignup').service('signupService', ['$q', 'apiService', function ($q, apiService) {

        var loginService = {};
		var createMerchant = function(parameters) {
	          var deferred = $q.defer();
	          var text = "merchant/signUp";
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
        var getSignUpData = function(parameters) {
            var deferred = $q.defer();
            var text = "merchant/get/signUp/data";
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
        var uploadMerchantImage = function (parameters) {
            var deferred = $q.defer();
            apiService.upload('merchant/upload/merchantType/image', parameters.file).then(function (response) {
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
	    loginService.getSignUpData = getSignUpData;
	    loginService.createMerchant = createMerchant;
	    loginService.uploadMerchantImage = uploadMerchantImage;
        return loginService;

    }]);
})();
