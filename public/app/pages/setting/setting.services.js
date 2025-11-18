/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('merchantSetting').service('settingServices', ['$q', 'apiService', function ($q, apiService) {

        var confServices = {};
        var getMerchantDetails = function (param) {
            var deferred = $q.defer();
            var text = 'merchant/get/profile';
            apiService.get(text).then(function (response) {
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

        var getSignUpData = function (parameters) {
            var deferred = $q.defer();
            var text = "merchant/get/signUp/data";
            apiService.get(text, parameters).then(function (response) {

                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject("Something went wrong while processing your request. Please Contact Administrator.");
            },
                function (response) {
                    deferred.reject(response);
                });
            return deferred.promise;
        };

        var updateRestaurantTime = function (parameters) {
            var deferred = $q.defer();
            apiService.update('merchant/update/settings/timings', parameters).then(function (response) {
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

        var getMerchantTimings = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/get/timings';
            apiService.get(text, parameters).then(function (response) {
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


        var changePassword = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/change/password';
            apiService.create(text, parameters).then(function (response) {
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

        var uploadSettingImage = function (parameters) {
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

        var updateSettings = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/update/profile';
            apiService.create(text, parameters).then(function (response) {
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

        var getBanks = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/get/banks';
            apiService.get(text, parameters).then(function (response) {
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

        var addMerchantBankInfo = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/add/bankInfo';
            apiService.create(text, parameters).then(function (response) {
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

        var addMerchantAdditionalBankInfo = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/add/additional-bankInfo';
            apiService.create(text, parameters).then(function (response) {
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

        var uploadVerificationImage = function (parameters) {
            var deferred = $q.defer();
            apiService.upload('upload/verification/document/image', parameters.file).then(function (response) {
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

        var updateVerificationDocuments = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/update/verification/document';
            apiService.create(text, parameters).then(function (response) {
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

        var updateHygieneDocuments = function (parameters) {
            var deferred = $q.defer();
            var text = 'merchant/update/hygene/document';
            apiService.create(text, parameters).then(function (response) {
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

        confServices.getMerchantDetails = getMerchantDetails;
        confServices.changePassword = changePassword;
        confServices.uploadSettingImage = uploadSettingImage;
        confServices.updateSettings = updateSettings;
        confServices.getMerchantTimings = getMerchantTimings;
        confServices.updateRestaurantTime = updateRestaurantTime;
        confServices.getBanks = getBanks;
        confServices.getSignUpData = getSignUpData;
        confServices.addMerchantBankInfo = addMerchantBankInfo;
        confServices.uploadVerificationImage = uploadVerificationImage;
        confServices.addMerchantAdditionalBankInfo = addMerchantAdditionalBankInfo;
        confServices.updateVerificationDocuments = updateVerificationDocuments;
        confServices.updateHygieneDocuments = updateHygieneDocuments;
        return confServices;

    }]);
})();