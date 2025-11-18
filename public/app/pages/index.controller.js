/**
 * Created by Mushahid on 07/10/2018.
 */
// Parent Index Controller
(function () {
    // Creating the Index Controller
    angular.module('login').controller('ParentController', ParentController);

    // Injecting the Dependencies in Index Controller
    ParentController.$inject = ['GlobalServices', '$q', '$scope', '$state', 'notificationServices', 'localStorageService', '$rootScope', '$uibModal'];

    // Function of IndexController
    function ParentController(GlobalServices, $q, $scope, $state, notificationServices, localStorageService, $rootScope, $uibModal) {


      
        $scope.badgeCount = 0;
        $scope.socket = null;
        $scope.myVar = null;
        $scope.isOpen = false;
        var checkUser = null;
        $scope.modalInstance = $uibModal;
        $scope.connectToServer = function () {
            console.log('Connecting to socket');
            GlobalServices.currentUser().then(function (res) {
                if (res.success === 1) {
                    console.log('Connection success');
                    // $scope.socket = io.connect(socketInfo.socketURL, { transports: ['websockets'] });

                    // $scope.socket = io.connect(socketInfo.socketURL);
                    $scope.socket = io.connect(socketInfo.socketURL, {
                        reconnectionDelay: 1000,
                        reconnection: true,
                        reconnectionAttemps: 10,
                        transports: ['websocket'],
                        agent: false,
                        upgrade: false,
                        forceNew: true,
                        rejectUnauthorized: false
                    });

                    console.log('Socket==', $scope.socket);

                    $scope.socket.on(socketInfo.newOrder, function (data) {
                        $scope.$apply(function () {
                            var orderId = null;
                            $scope.badgeCount = data.socket.resource.badge;
                            var notifications = this;
                            notifications.count = $scope.badgeCount;
                           
                            orderId = data.socket.resource.orderId;

                            if ($scope.isOpen === false) {
                                $scope.myVar = setInterval(function () {
                                    var audio = new Audio('https://afroqliqstaging.s3.eu-west-2.amazonaws.com/sounds/piece-of-cake.mp3');
                                    audio.play();
                                }, 1000);
                                $scope.modalInstance = $uibModal.open({
                                    controller: 'ParentController', //new controller create
                                    controllerAs: 'ctg',
                                    animation: true,
                                    templateUrl: '../app/pages/notificationPopUp.html',
                                    scope: $scope,
                                    resolve: {
                                        key: function () {
                                            return notifications;
                                        }
                                    }
                                });

                                $scope.modalInstance.result.catch(function () {
                                    //     //Do stuff with respect to dismissal
                                    clearInterval($scope.myVar);
                                });

                                // //Runs when modal is closed without being dismissed, i.e when you close it
                                // //via $scope.theModal.close(...);
                                $scope.modalInstance.result.then(function (datapassedinwhileclosing) {
                                    //     //Do stuff with respect to closure
                                    clearInterval($scope.myVar);
                                });

                                $scope.isOpen = true;
                            }
                            $scope.modalInstance.result.finally(function () {
                                if (orderId)
                                    $state.go('merchantOrderDetails', { orderId: orderId });

                                $scope.isOpen = false;
                            });

                        });
                    });

                    $scope.socket.on(socketInfo.merchantOrderCountRefresh, function (data) {
                        $scope.$apply(function () {
                            var audio = new Audio('https://afroqliqstaging.s3.eu-west-2.amazonaws.com/sounds/piece-of-cake.mp3');
                            audio.play();
                            $scope.badgeCount = data.socket.resource.badge;
                        });
                    });

                    $scope.socket.on(socketInfo.orderCancelled, function (data) {
                        $scope.$apply(function () {
                            var audio = new Audio('https://afroqliqstaging.s3.eu-west-2.amazonaws.com/sounds/piece-of-cake.mp3');
                            audio.play();
                            $scope.badgeCount = data.socket.resource.badge;
                        });
                    });

                    $scope.socket.on(socketInfo.merchantOrderCompleted, function (data) {
                        $scope.$apply(function () {
                            var orderId = null;
                            $scope.badgeCount = data.socket.resource.badge;
                            var notifications = this;
                            notifications.count = $scope.badgeCount;

                            orderId = data.socket.resource.orderId;

                            if ($scope.isOpen === false) {
                                $scope.myVar = setInterval(function () {
                                    var audio = new Audio('https://afroqliqstaging.s3.eu-west-2.amazonaws.com/sounds/piece-of-cake.mp3');
                                    audio.play();
                                }, 1000);
                                $scope.modalInstance = $uibModal.open({
                                    controller: 'ParentController', //new controller create
                                    controllerAs: 'ctg',
                                    animation: true,
                                    templateUrl: '../app/pages/popUpOrderCompleted.html',
                                    scope: $scope,
                                    resolve: {
                                        key: function () {
                                            return notifications;
                                        }
                                    }
                                });

                                $scope.modalInstance.result.catch(function () {
                                    //     //Do stuff with respect to dismissal
                                    clearInterval($scope.myVar);
                                });

                                // //Runs when modal is closed without being dismissed, i.e when you close it
                                // //via $scope.theModal.close(...);
                                $scope.modalInstance.result.then(function (datapassedinwhileclosing) {
                                    //     //Do stuff with respect to closure
                                    clearInterval($scope.myVar);
                                });

                                $scope.isOpen = true;
                            }
                            $scope.modalInstance.result.finally(function () {
                                if (orderId)
                                    $state.go('merchantOrderDetails', { orderId: orderId });

                                $scope.isOpen = false;
                            });

                        });



                    });

                    $scope.socket.on(socketInfo.adminNotificationEvent, function (data) {
                        $scope.$apply(function () {
                            console.log(data.socket);
                            var audio = new Audio('https://afroqliqstaging.s3.eu-west-2.amazonaws.com/sounds/piece-of-cake.mp3');
                            audio.play();
                            $scope.badgeCount = $scope.badgeCount + 1;
                        });
                    });

                    $scope.badgeCount = 0;
                    var notificationLimit = 5,
                        notificationOffset = 0;
                    var notifyParams = {
                        offset: notificationOffset,
                        limit: notificationLimit
                    };

                    checkUser = localStorageService.get('user');
                    if (checkUser) {
                        $scope.user = checkUser;
                        $rootScope.$broadcast('signUpUser', $scope.user);
                    }

                    notificationServices.getNotifications(notifyParams).then(function (res) {
                        if (res.success === 1) {
                            $scope.badgeCount = res.data.newNotificationsCount;
                        }
                    });
                } else {
                    console.log('Connection failed');
                }
            });
            $scope.goToOrder = function (data) {
                var params = {
                    notificationId: data._id
                };

                console.log(socketInfo.merchantNotificationRead, $scope)

                $scope.socket.emit(socketInfo.merchantNotificationRead, params, function (response) {
                    $scope.badgeCount = $scope.badgeCount;
                });

                if (data.isAdminSendedNotification == 'false' || !data.isAdminSendedNotification) {
                    $state.go('merchantOrderDetails', { orderId: data.orderId });
                }
            };
        };

        $scope.disconnectSocket = function () {
            console.log('Disconnecting Socket');

            $scope.socket.disconnect();

        };

        $scope.connectToServer();

    }

    // app.controller("ModelHandlerController", function ($scope, $uibModalInstance) {

    //     // $scope.cancelModal = function () {
    //     //     console.log("cancelmodal");
    //     //     $uibModalInstance.dismiss('close');
    //     // }
    //     // $scope.ok = function () {
    //     //     $uibModalInstance.close('save');

    //     // }

    // });
})();