/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';

    angular.module('merchantOrder', []).config(routeConfig);

    /** @ngInject */
    function routeConfig($stateProvider, $urlRouterProvider) {

        function authentication(GlobalServices, $q, localStorageService, $state) {
            var d = $q.defer();
            var checkUser = localStorageService.get("user");
            if (checkUser !== null) {
                d.resolve(checkUser);
            } else {
                GlobalServices.currentUser().then(function (data) {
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
            .state('merchantOrder', {
                url: '/orders',
                templateUrl: '../app/pages/Orders/orderListing.html',
                controller: 'merchantOrderController',
                controllerAs: "ctg",
                title: 'Orders',
                sidebarMeta: {
                    icon: 'fa fa-shopping-cart',
                    order: 1,
                    imgIcon: '../assets/img/icon-orders.svg'
                },
                resolve: {
                    $user: authentication
                  },
            })
            .state('merchantOrderDetails', {
                url: '/order/:orderId',
                templateUrl: '../app/pages/Orders/orderDetails.html',
                controller: 'merchantOrderDetailController',
                controllerAs: "ctg",
                title: 'Order Details',
                resolve: {
                    $user: authentication
                },
            });

        $urlRouterProvider.when('/orders','/orders');
    }

})();
