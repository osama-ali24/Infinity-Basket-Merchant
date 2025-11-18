/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';

    angular.module('merchantPromotion', []).config(routeConfig);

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
            .state('merchantPromotion', {
                url: '/promotions',
                templateUrl: '../app/pages/promotion/promotionListing.html',
                controller: 'merchantPromotionController',
                controllerAs: "ctg",
                title: 'Promotions',
                sidebarMeta: {
                    icon: 'fa fa-shopping-cart',
                    order: 4,
                    imgIcon: '../assets/img/icon-promocodes.svg'
                },
                resolve: {
                    $user: authentication
                  },
            })

        $urlRouterProvider.when('/promotions','/promotions');
    }

})();
