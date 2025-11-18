    /**
     * Created by Mushahid on 3/29/2018.
     */
    (function() {
        angular.module('merchantProduct').service('productService', ['$q', 'apiService', function($q, apiService) {

            var confServices = {};
            var getProducts = function(parameters) {
                var deferred = $q.defer();
                var text = 'merchant/products/list/' + parameters.offset + '/' + parameters.limit;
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
            var editProduct = function(parameters) {
                var deferred = $q.defer();
                var text = parameters.serviceUrl;
                //   parameters.image = parameters.ProductsImages;
                console.log('My service====', parameters);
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

            var uploadProductImage = function(parameters) {
                var deferred = $q.defer();
                apiService.upload('merchant/products/upload/image', parameters.file).then(function(response) {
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

            var deleteProductById = function(parameter) {
                var deferred = $q.defer();
                var text = 'merchant/products/delete/' + parameter;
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

            var getPromotionsCategories = function(parameters) {
                var deferred = $q.defer();
                var text = 'merchant/products/fetch/categories/promotions';
                apiService.get(text, parameters).then(function(response) {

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

            var bulkUpload = function(parameters) {
                var deferred = $q.defer();
                var text = 'merchant/products/bulkUpload';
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

            var getCatalogImages = function(params) {
                var deferred = $q.defer();
                var text = 'merchant/products/fetch-catalouge-images?searchText=' + params.searchText;
                if (params.sortBy) {
                    text += '&sortBy=' + params.sortBy;
                }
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

            confServices.getProducts = getProducts;
            confServices.editProduct = editProduct;
            confServices.uploadProductImage = uploadProductImage;
            confServices.deleteProductById = deleteProductById;
            confServices.getPromotionsCategories = getPromotionsCategories;
            confServices.bulkUpload = bulkUpload;
            confServices.getCatalogImages = getCatalogImages;
            return confServices;

        }]);
    })();