/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';

    angular.module('merchantLinked', []).config(routeConfig);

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
            .state('merchantLinked', {
                url: '/linked-product/:categoryId',
                templateUrl: '../app/pages/linkedProduct/linkedListing.html',
                controller: 'merchantLinkedProductController',
                controllerAs: "ctg",
                title: 'Linked Products',
                resolve: {
                   $user: authentication
                },
            });
    }

})();
