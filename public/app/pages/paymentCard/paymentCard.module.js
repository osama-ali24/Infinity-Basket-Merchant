/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    'use strict';

    angular.module('paymentCard', ['angularPayments']).config(routeConfig);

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

        $stateProvider.state('paymentCard', {
                url: '/card',
                templateUrl: '../app/pages/paymentCard/paymentCards.html',
                controller: 'paymentCardController',
                controllerAs: 'pc',
                title: 'Payment Cards',
                sidebarMeta: {
                    icon: 'fa fa-credit-card',
                    order: 4,
                    // imgIcon: '../assets/img/icon-products.svg'
                },
                resolve: {
                    $user: authentication
                },
            });

        $urlRouterProvider.when('/card', '/card');
    }

})();