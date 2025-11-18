/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';
    angular.module('merchantForgot', [])
        .config(routeConfig);

    /** @ngInject */
    function routeConfig($stateProvider) {
        $stateProvider
            .state('forgot', {
                url: '/forgot-password',
                templateUrl: '../app/pages/forgot/forgot.html',
                title: 'Forgot',
                controller: 'forgotCtrl',
                controllerAs: 'forgot',
            });
    }

})();
