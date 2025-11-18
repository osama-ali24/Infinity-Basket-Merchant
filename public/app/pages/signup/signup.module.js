/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';
    angular.module('merchantSignup', [])
        .config(routeConfig);

    /** @ngInject */
    function routeConfig($stateProvider) {
        $stateProvider
            .state('signup', {
                url: '/become-vendor',
                templateUrl: '../app/pages/signup/signup.html',
                title: 'Signup',
                controller: 'signupCtrl',
                controllerAs: 'signup',
            });
    }

})();
