/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('paymentCard').controller('paymentCardController', paymentCardController);

    paymentCardController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'customOrderService', '$uibModal', 'usSpinnerService'];

    function paymentCardController($scope, toastr, $state, localStorageService, customOrderService, $uibModal, usSpinnerService) {
        var paymentCard = this;
        paymentCard.currentUser = localStorageService.get('user');
        paymentCard.itemsPerPage = 10;
        paymentCard.cards = [];
        paymentCard.tableState = '';

        paymentCard.getPaymentCards = function(tableState) {
            usSpinnerService.spin('spinner-1');
            paymentCard.noDataFound = false;
            var params = {
                offset: 0,
                limit: 25,
            };
            return customOrderService.getUserCards(params).then(function(res) {
                console.log(res);
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    paymentCard.cards = res.data.customer.cards;
                    if (paymentCard.cards.length === 0) {
                        paymentCard.noDataFound = true;
                    }
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Card Listing');
                }
            });
        };

        paymentCard.addNewCard = function() {
            $uibModal.open({
                controller: 'AddCardController',
                controllerAs: 'ac',
                windowClass: 'app-modal-window',
                templateUrl: '../app/pages/paymentCard/card.html',
                resolve: {
                    $user: function() {
                        return paymentCard.currentUser;
                    }
                }
            });
        };

        paymentCard.makeDefaultCard = function(item) {
            usSpinnerService.spin('spinner-1');
            var params = {
                cardId: item.cardId
            };
            return customOrderService.makeDefaultCard(params).then(function(res) {
                console.log(res);
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    usSpinnerService.stop('spinner-1');
                    $state.reload();
                    toastr.success(res.message, 'Card');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Card Listing');
                }
            });
        };

        paymentCard.deleteCard = function(item) {
            usSpinnerService.spin('spinner-1');
            var params = {
                cardId: item.cardId
            };
            return customOrderService.removedCard(params).then(function(res) {
                console.log(res);
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    usSpinnerService.stop('spinner-1');
                    $state.reload();
                    toastr.success(res.message, 'Card');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Card Listing');
                }
            });
        };

    }

    angular.module('paymentCard').controller('AddCardController', function($scope, $uibModalInstance, $state, usSpinnerService, customOrderService, $user, toastr) {
        $scope.stripeCallback = function(code, result) {
            if (result.error) {
                console.log(result.error);
                toastr.error(result.error.message, 'Card');
            } else {
                usSpinnerService.spin('spinner-1');
                return customOrderService.addUserCard({ token: result.id }).then(function(res) {
                    if (res.success == '1') {
                        usSpinnerService.stop('spinner-1');
                        $uibModalInstance.close();
                        $state.reload();
                        toastr.success(res.message, 'Card');
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Card');
                    }
                });
            }
        };
    });
})();