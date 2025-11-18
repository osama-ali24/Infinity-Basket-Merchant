/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';

    angular.module('merchantStatement', []).config(routeConfig);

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
            .state('merchantStatement', {
                url: '/statement',
                templateUrl: '../app/pages/statement/statementListing.html',
                controller: 'merchantStatementController',
                controllerAs: "ctg",
                title: 'Monthly Statement',
                sidebarMeta: {
                    icon: 'fa fa-shopping-cart',
                    order: 5,
                    imgIcon: '../assets/img/icon-statements.svg'
                },
                resolve: {
                    $user: authentication
                  },
            })

        $urlRouterProvider.when('/statement','/statement');
    }

})();
