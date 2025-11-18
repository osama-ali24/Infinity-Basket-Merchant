/**
 * @author v.lugovksy
 * created on 16.12.2015
 */
(function () {
    'use strict';

    angular.module('BlurAdmin.theme.components')
        .directive('pageTop', pageTop);

    /** @ngInject */
    function pageTop() {
        return {
            restrict: 'E',
            templateUrl: '../app/theme/components/pageTop/pageTop.html',
            controller: function ($scope, $state, localStorageService) {
                $scope.$on('signUpUser', function (event, args) {
                    var checkUser = localStorageService.get("user");
                    $scope.user = checkUser;
                });
            }
        };
    }

    angular.module('BlurAdmin.pages').directive('activities', function () {
        return {
            restrict: 'A',
            templateUrl: '../app/pages/widgets/activities.html',
            controller: function ($scope, $element, notificationServices, $state) {
                var limit = 5, offset = 0;
                $scope.activities = [];
                $scope.vendorName = '';
                var stop = false;
                $scope.busy = false;

                $scope.lazyLoad = function () {
                    if ($scope.busy) return;
                    $scope.busy = true;
                    if (stop == false) {
                        $scope.loader = angular.element(document.querySelector('body'));
                        $scope.loader.addClass('custom-loader');
                        if (offset < 1) {
                            $scope.activities = [];
                        }
                        var params = {
                            offset: offset,
                            limit: limit
                        }
                        notificationServices.getNotifications(params).then(function (res) {
                            if (res.success === 1) {
                                $scope.loader.removeClass('custom-loader');
                                offset = offset + 5;
                                var newActivities = res.data.notifications;
                                var total = (res.data.notifications).length;
                                if (total < 5) {
                                    stop = true;
                                } else {
                                    $scope.busy = false;
                                }
                                if (newActivities.length > 0) {
                                    var addArr = newActivities;
                                    angular.forEach(addArr, function (value, key) {
                                        $scope.activities.push(value);
                                    });
                                    // $scope.activities = $scope.activities.reverse();
                                } else {
                                    offset = offset - 5;
                                    stop = offset;
                                }

                            }
                        });
                    } else {
                        $scope.busy = false;
                    }
                };

                $scope.notificationToZero = function () {
                    $scope.badgeCount = 0;
                    $scope.busy = false;
                    offset = 0;
                    stop = false;
                    $scope.activities = [];

                };

                $scope.loadNotifications = function () {
                    var limit = 5, firstOffset = 0;
                    var params = {
                        offset: firstOffset,
                        limit: limit
                    };
                    $scope.activities = [];
                    $scope.busy = false;
                    stop = false;
                    offset = 0;
                    notificationServices.getNotifications(params).then(function (res) {
                        if (res.success === 1) {
                            var newActivities = res.data.notifications;
                            // $scope.badgeCount = 0;
                            if (newActivities.length > 0) {
                                var addArr = newActivities;
                                angular.forEach(addArr, function (value, key) {
                                    $scope.activities.push(value);
                                });
                                // $scope.activities = $scope.activities.reverse();
                            }
                        }
                    });
                };
            }
        }
    });
})();