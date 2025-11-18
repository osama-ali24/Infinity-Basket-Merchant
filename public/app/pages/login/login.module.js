/**
 * Created by Raza on 7/28/2017.
 */
( function () {
    'use strict';
    angular.module('login', [])
        .config(routeConfig);

    /** @ngInject */
    function routeConfig ($stateProvider) {

        function authentication (GlobalServices, $q, localStorageService, $state) {
            var d = $q.defer();
            GlobalServices.currentUser().then(function (data) {
                if (data.success === 0) {
                    localStorageService.remove('user');
                    d.resolve(data);
                } else if (data.success === 1) {
                    localStorageService.set('user', data.data.account);
                    $state.go('merchantOrder');
                } else {
                    localStorageService.remove('user');
                    d.resolve(data);
                }
            });
            return d.promise;
        }


        $stateProvider
            .state('login', {
                url: '/',
                templateUrl: '../app/pages/login/login.html',
                title: 'Login',
                controller: 'loginCtrl',
                controllerAs: 'login',
                resolve: {
                    $user: authentication
                },
            })
            .state('logout', {
                url: '/logout',
                title: 'Logout',
                controller: 'SignOutController',
                controllerAs: 'logout',
            });
    }

} )();