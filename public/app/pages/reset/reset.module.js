/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    'use strict';
    angular.module('merchantReset', [])
        .config(routeConfig);

    /** @ngInject */
    function routeConfig($stateProvider) {
        $stateProvider
            .state('reset', {
                url: '/reset/password/:tokenId',
                templateUrl: '../app/pages/reset/reset.html',
                title: 'Reset',
                controller: 'resetCtrl',
                controllerAs: 'reset',
            });
    }

})();
