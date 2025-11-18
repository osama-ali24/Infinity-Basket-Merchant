/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    'use strict';

    angular.module('merchantProduct', []).config(routeConfig);

    /** @ngInject */
    function routeConfig($stateProvider, $urlRouterProvider) {

        function authentication(GlobalServices, $q, localStorageService, $state) {
            var d = $q.defer();
            var checkUser = localStorageService.get('user');
            if (checkUser !== null) {
                d.resolve(checkUser);
            } else {
                GlobalServices.currentUser().then(function(data) {
                    if (data.success === 0) {
                        $state.go('login');
                    } else {
                        localStorageService.set('user', data.data);
                        d.resolve(data.user);
                    }
                });
            }
            return d.promise;
        }

        $stateProvider
            .state('merchantProduct', {
                url: '/m-product',
                templateUrl: '../app/pages/product/productListing.html',
                controller: 'merchantProductController',
                controllerAs: 'ctg',
                title: 'Products',
                sidebarMeta: {
                    icon: 'fa fa-shopping-cart',
                    order: 3,
                    imgIcon: '../assets/img/icon-products.svg'
                },
                resolve: {
                    $user: authentication
                },
            });

        $urlRouterProvider.when('/m-products', '/m-products');
    }

})();