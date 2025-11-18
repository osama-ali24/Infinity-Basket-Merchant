/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('customOrder').service('customOrderService', ['$q', 'apiService', function ($q, apiService) {

        var customOrderService = {};
        var getUserCards = function (parameters) {
            var deferred = $q.defer();
            var text = 'stripe/vendor/fetch';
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

        var addUserCard = function (parameters) {
            var deferred = $q.defer();
            var text = 'stripe/vendor/card/add';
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

        var makeDefaultCard = function (parameters) {
            var deferred = $q.defer();
            var text = 'stripe/vendor/card/default';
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

        var removedCard = function (parameters) {
            var deferred = $q.defer();
            var text = 'stripe/vendor/card/delete';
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

        var getDistanceService = function (parameters) {
            var deferred = $q.defer();
            var text = 'fetch/google-direction-api-data';
            apiService.get(text + '?originLat=' + parameters.pickUp.lat + '&originLng=' + parameters.pickUp.long + '&destLat=' + parameters.dropOff.lat + '&destLng=' + parameters.dropOff.long).then(function (response) {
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

        var fetchPackagesSizes = function (parameters) {
            var deferred = $q.defer();
            var text = 'user/orders/fetch/package/sizes';
            apiService.get(text + '?distance=' + parameters.distance).then(function (response) {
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

        var customOrderPost = function(parameters) {
            var deferred = $q.defer();
            var text = 'user/orders/custom/pickup/order?isOrderDoneByMerchant=true';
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

        var uploadImage = function (parameters) {
            var deferred = $q.defer();
            var text = 'upload/image';
            apiService.upload(text, parameters.file).then(function (response) {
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

        customOrderService.getUserCards = getUserCards;
        customOrderService.addUserCard = addUserCard;
        customOrderService.makeDefaultCard = makeDefaultCard;
        customOrderService.removedCard = removedCard;
        customOrderService.getDistanceService = getDistanceService;
        customOrderService.fetchPackagesSizes = fetchPackagesSizes;
        customOrderService.customOrderPost = customOrderPost;
        customOrderService.uploadImage = uploadImage;
        return customOrderService;

    }]);
})();
