/**
 * @author v.lugovsky
 * created on 16.12.2015
 */
(function() {
    'use strict';
    angular.module('BlurAdmin.pages', [
        'ui.router', 'LocalStorageModule', 'login', 'angularSpinner', 'merchantOrder', 'merchantForgot',
        'merchantSignup', 'merchantReset', 'merchantCategory', 'merchantProduct', 'merchantSetting',
        'merchantLinked', 'merchantNotification', 'webBanner'
        // , 'paymentCard'
    ]).config(routeConfig);

    // "merchantStatement"
    /** @ngInject */
    function routeConfig($urlRouterProvider, baSidebarServiceProvider) {
        $urlRouterProvider.otherwise('/');
    }

    angular.module('BlurAdmin.pages').config(['$locationProvider', function($locationProvider) {
        $locationProvider.html5Mode({
            enabled: true,
            requireBase: true
        });
    }]);

    angular.module('BlurAdmin.pages').config(['usSpinnerConfigProvider', function(usSpinnerConfigProvider) {
        usSpinnerConfigProvider.setDefaults({ color: 'green', radius: 15, width: 6, length: 12 });
    }]);

    angular.module('BlurAdmin.pages').config(function(localStorageServiceProvider) {
        localStorageServiceProvider
            .setPrefix('onDemandMerchant')
            .setStorageType('sessionStorage');
    });

    angular.module('BlurAdmin.pages').constant('appSettings', appConfig);

    angular.module('BlurAdmin.pages').config(function($httpProvider) {
        $httpProvider.defaults.withCredentials = true;
    });

    angular.module('BlurAdmin.pages').config(['$windowProvider', function($windowProvider) {
        var $window = $windowProvider.$get();
        $window.Stripe.setPublishableKey('pk_live_51H0m1bJ7RbKmgnbyqucKcP9sUzelPlX1eLnIZMpckAtCGJWU7GMqdVYJtrNIgLtZnjUFc4LK6ttW4Se0Gqana3jC00hCRFSV43');
    }]);

    angular.module('BlurAdmin.pages').directive('numberMask', function() {
        return {
            restrict: 'A',
            controller: function($scope, $element) {
                $element.on('keydown', function(event) {

                    if (event.which == 64 || event.which == 16) {
                        // to allow numbers and F5 to refresh page
                        return false;
                    } else if (event.which >= 48 && event.which <= 57) {
                        // to allow numbers
                        return true;
                    } else if (event.which >= 96 && event.which <= 105) {
                        // to allow numpad number
                        return true;
                    } else if ([8, 9, 13, 27, 37, 38, 39, 40, 107].indexOf(event.which) > -1) {
                        // to allow backspace, tab, enter, escape, arrows, numPad+
                        return true;
                    } else if (event.which == 65 && event.ctrlKey === true) {
                        // Ctrl+A
                        return true;
                    } else if (event.which == 187 && event.shiftKey === true) {
                        // Shift +
                        return true;
                    } else if (event.which == 86 && event.ctrlKey === true) {
                        // Ctrl+C
                        return true;
                    } else if (event.which == 67 && event.ctrlKey === true) {
                        // Ctrl+V
                        return true;
                    } else {
                        event.preventDefault();
                        // to stop others
                        return false;
                    }
                });
            }
        };
    });


    angular.module('BlurAdmin.pages').directive('starRating', function() {
        return {
            restrict: 'A',
            templateUrl: '../app/pages/widgets/rating.html',
            scope: {
                ratingValue: '=',
                max: '=',
            },
            link: function(scope, elem, attrs) {

                var updateStars = function() {
                    scope.stars = [];
                    for (var i = 0; i < scope.max; i++) {
                        scope.stars.push({
                            filled: i < scope.ratingValue
                        });
                    }
                };

                scope.$watch('ratingValue', function(oldVal, newVal) {
                    if (newVal) {
                        updateStars();
                    }
                });
            }
        };
    });
})();