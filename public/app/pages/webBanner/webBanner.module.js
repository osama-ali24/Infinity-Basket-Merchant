/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    'use strict';

    angular.module('webBanner', []).config(routeConfig);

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
            .state('adminBanner', {
                url: '/banner',
                templateUrl: '../app/pages/webBanner/webBannerListing.html',
                controller: 'adminWebBannerController',
                controllerAs: 'ctg',
                title: 'Banners',
                sidebarMeta: {
                    icon: 'fa fa-ad',
                    order: 15,
                    imgIcon: '../assets/img/promo-solid.svg'
                },
                resolve: {
                    $user: authentication,
                },
            });

        $urlRouterProvider.when('/banner', '/banner');
    }

})();