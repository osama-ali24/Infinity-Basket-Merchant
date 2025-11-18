/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('merchantPromotion').service('promotionServices', ['$q', 'apiService', function($q, apiService) {

        var confServices = {};
        var getPromotions = function(parameters) {
            var deferred = $q.defer();
            var text = 'merchant/promotions/list/' + parameters.offset + '/' + parameters.limit;
            apiService.create(text, parameters).then(function(response) {

                    if (response)
                        deferred.resolve(response);
                    else
                        deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
                },
                function(response) {
                    deferred.reject(response);
                });
            return deferred.promise;
        };
        var editPromotion = function(parameters) {
            var deferred = $q.defer();
            var text = 'merchant/promotions/add';
            apiService.create(text, parameters).then(function(response) {

                    if (response)
                        deferred.resolve(response);
                    else
                        deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
                },
                function(response) {
                    deferred.reject(response);
                });
            return deferred.promise;
        };

        var deletePromotion = function(parameter) {
            var deferred = $q.defer();
            var text = 'merchant/promotions/delete/' + parameter;
            apiService.get(text).then(function(response) {

                    if (response)
                        deferred.resolve(response);
                    else
                        deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
                },
                function(response) {
                    deferred.reject(response);
                });
            return deferred.promise;
        };


        var uploadPromotionImage = function(parameters) {
            var deferred = $q.defer();
            apiService.upload('upload/image', parameters.file).then(function(response) {
                    if (response)
                        deferred.resolve(response);
                    else
                        deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
                },
                function(response) {
                    deferred.reject(response);
                });
            return deferred.promise;
        };

        confServices.getPromotions = getPromotions;
        confServices.editPromotion = editPromotion;
        confServices.uploadPromotionImage = uploadPromotionImage;
        confServices.deletePromotion = deletePromotion;
        return confServices;

    }]);
})();
