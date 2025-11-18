/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    'use strict';

    angular.module('customOrder', []).config(routeConfig);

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
            .state('customOrder', {
                url: '/customOrder',
                templateUrl: '../app/pages/customOrder/customOrder.html',
                controller: 'customOrderController',
                controllerAs: 'co',
                title: 'Delivery Service',
                sidebarMeta: {
                    icon: 'fa fa-cubes',
                    order: 5,
                    // imgIcon: '../assets/img/icon-products.svg'
                },
                resolve: {
                    $user: authentication
                },
            });

        $urlRouterProvider.when('/customOrder', '/customOrder');
    }

})();
