/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('webBanner').service('webBannerServices', ['$q', 'apiService', function($q, apiService) {

        var bannerServices = {};
        var getAllBanners = function(parameters) {
            var deferred = $q.defer();
            var text = 'web-banner/list';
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
        var createBanner = function(parameters) {
            var deferred = $q.defer();
            var text = parameters.serviceUrl;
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

        var updateBannerStatus = function(parameter) {
            var deferred = $q.defer();
            var text = 'web-banner/toggle';
            apiService.create(text, parameter).then(function(response) {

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

        var deleteBanner = function(parameter) {
            var deferred = $q.defer();
            var text = 'web-banner/delete';
            apiService.create(text, parameter).then(function(response) {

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

        var uploadBannerVideo = function(parameters) {
            var deferred = $q.defer();
            apiService.upload('web-banner/video/upload', parameters.file).then(function(response) {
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

        bannerServices.getAllBanners = getAllBanners;
        bannerServices.createBanner = createBanner;
        bannerServices.uploadPromotionImage = uploadPromotionImage;
        bannerServices.updateBannerStatus = updateBannerStatus;
        bannerServices.deleteBanner = deleteBanner;
        bannerServices.uploadBannerVideo = uploadBannerVideo;
        return bannerServices;

    }]);
})();
