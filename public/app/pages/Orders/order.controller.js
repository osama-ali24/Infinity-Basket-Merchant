// const { identity } = require("lodash");

/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('merchantOrder').controller('merchantOrderController', merchantOrderController);

    merchantOrderController.$inject = ['$scope', '$state', 'toastr', 'localStorageService', 'orderService', '$uibModal', 'usSpinnerService'];

    function merchantOrderController($scope, $state, toastr, localStorageService, orderService, $uibModal, usSpinnerService) {
        var ctg = this;
        ctg.currentUser = localStorageService.get('user');
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.orders = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getOrders = getOrders;
        ctg.filterListings = filterListings;
        ctg.tableState = '';
        ctg.orderListingStatus = 'all';
        ctg.showingTotalEntries = 0;

        /*
         * Orders Status
         * 0 - temp Order
         * 1 - Open
         * 2 - Accepted By Merchant
         * 3 - Ready for Pickup
         * 4 - Accepted by Rider
         * 5 - In-Progress
         * 6 - Delivered
         * 7 - Completed
         * 8 - Cancelled by user
         * 9 - Cancelled by SP
         * 10 - Cancelled by Merchant
         *
         * */

        function getOrders(tableState) {
            ctg.tableState = tableState;
            usSpinnerService.spin('spinner-1');
            ctg.noDataFound = false;
            var pagination = tableState.pagination;
            var start = pagination.start || 0;
            var number = pagination.number || 10;
            var params = {
                offset: start,
                limit: number,
                status: ctg.orderListingStatus,
                language: ctg.selectedLanguage
            };

            ctg.showingCurrentEntries = params.offset + 1;

            if (ctg.show == '') {
                params.limit = 10;
                ctg.itemsPerPage = 10;
            } else if (ctg.show == '20') {
                params.limit = 20;
                ctg.itemsPerPage = 20;
            } else if (ctg.show == '30') {
                params.limit = 30;
                ctg.itemsPerPage = 30;
            } else if (ctg.show == '40') {
                params.limit = 40;
                ctg.itemsPerPage = 40;
            } else if (ctg.show == '50') {
                params.limit = 50;
                ctg.itemsPerPage = 50;
            }
            return orderService.getOrders(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.orders = res.data.orders;
                    ctg.ordersCount = res.data.ordersCount;

                    if (ctg.currentPage == 0) {
                        ctg.showingTotalEntries = res.data.orders.length;
                    } else {
                        ctg.showingTotalEntries = 1;
                        if (res.data.orders.length < ctg.itemsPerPage) {
                            ctg.showingTotalEntries = res.data.totalRecords;
                        } else {
                            ctg.showingTotalEntries = (res.data.orders.length * (ctg.currentPage + 1));
                        }
                    }

                    ctg.totalRecords = res.data.totalRecords;
                    if (res.data.orders < 1) {
                        ctg.noDataFound = true;
                    }
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Orders');
                }
            });
        }

        function filterListings(status) {
            if (status == 'all' || status == 'inProgress' || status == 'cancelled') {
                ctg.orderListingStatus = status;
            } else {
                ctg.orderListingStatus = parseInt(status);
            }

            getOrders(ctg.tableState);
        }

        ctg.getDetails = getDetails;

        function getDetails(data) {
            $state.go('merchantOrderDetails', { orderId: data._id });
        }

    }

    angular.module('merchantOrder').controller('merchantOrderDetailController', function($scope, $state, toastr, usSpinnerService, orderService, $uibModal) {
        var data = this;
        data.rejectedReason = '';
        var modalInstance = $uibModal;

        //    var edit = this;
        // data.item = angular.copy(key);
        $scope.orderStatusChange = function(status) {
            $scope.orderStatus = '';
            if (status == 0) {
                usSpinnerService.spin('spinner-1');
                $scope.orderStatus = 'cancel';
            } else if (status == 1) {
                usSpinnerService.spin('spinner-1');
                $scope.orderStatus = 'accept';
            } else if (status == 3) {
                usSpinnerService.spin('spinner-1');
                $scope.orderStatus = 'ready';
            } else if (status == 4) {
                usSpinnerService.spin('spinner-1');
                $scope.orderStatus = 'order-picked';
            }
            // else if (status == 2) {
            //     $scope.orderStatus = 'reject';
            // }

            if (status == 2) {
                var reject = this;
                usSpinnerService.stop('spinner-1');
                modalInstance = $uibModal.open({
                    animation: true,
                    // controller: 'merchantOrderDetailController', //new controller create
                    // controllerAs: 'rejectReasons',
                    // windowClass: 'app-modal-window',
                    templateUrl: '../app/pages/Orders/orderCancel.html',
                    scope: $scope,
                    resolve: {
                        key: function() {
                            return reject;
                        }
                    }
                });
                modalInstance.result.then(function() {
                    console.log('fully closed with successful validation');
                });

            } else {
                var params = {
                    status: $scope.orderStatus,
                    orderId: $state.params.orderId
                };
                return orderService.orderStatusChange(params).then(function(res) {
                    if (res.success == '1') {
                        usSpinnerService.stop('spinner-1');
                        $state.reload();
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Details');
                    }
                });
            }
        };

        $scope.rejectOrder = function(data) {
            if ((data && data.rejectedReason === undefined) || (data && data.rejectedReason === '')) {
                toastr.error('Please provide rejected reason.', 'Details');
                return;
            }
            $scope.orderStatus = 'reject';
            $scope.rejectedReason = data.rejectedReason;
            var params = {
                status: $scope.orderStatus,
                orderId: $state.params.orderId,
                rejectedReason: $scope.rejectedReason
            };
            return orderService.orderStatusChange(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    modalInstance.close();
                    $state.reload();
                    toastr.success(res.message, 'Details');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Details');
                }
            });
        };

        $scope.displayImagePopup = function(item) {
            angular.element(document.querySelector('body')).css('overflow', 'hidden');
            angular.element(document.getElementById('image-custom-popup')).fadeIn(500);
            angular.element(document.getElementById('image-custom-popup')).html('');
            var temp = "<div class='image-popup'>" +
            "<div class='close-custom-popup'><span ng-click='closeImagePopup()'><i class='fa fa-remove' style='font-size:36px;color: #FFF'></i></span></div>" +
            "<img src='" + item + "'>" +
            '</div>';
            angular.element(document.getElementById('image-custom-popup')).append(temp);
            // order.popupOpened = true;
        };

        $scope.closeImagePopup = function() {
            console.log('HHhhh')
            angular.element(document.querySelector('body')).css('overflow', 'auto');
            angular.element(document.getElementById('image-custom-popup')).fadeOut(500);
            angular.element(document.getElementById('image-custom-popup')).html('');
        };

        $scope.printToCart = function() {
            var popupWinindow = window.open('', '_blank', 'width=600,height=700,scrollbars=no,menubar=no,toolbar=no,location=no,status=no,titlebar=no');
            var appendHtml = '<html><head><link rel="stylesheet" type="text/css" href="style.css" /></head><body onload="window.print()" style="padding:0; margin:0;font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";;background-color:#eeeeee;">\n' +
                '<table cellpadding="0" cellspacing="0" align="center" style="max-width:100%;">\n' +
                '<tr>\n' +
                '<td style="padding-top:70px;">\n' +
                '<img src="https://infinitystaging.s3.me-south-1.amazonaws.com/app_icon.png"\n' +
                'alt="" style="height: 100px; width: 200px\n' +
                'padding-bottom: 10px;\n' +
                'margin-left: 44%;">\n' +
                '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td style="padding: 50px; width: 1000px; background-color:#FFF;">\n' +
                '<table cellpadding="0" cellspacing="0" style="width:100%;">\n' +
                // '<tr>\n' +
                // '<td\n' +
                // 'style="color:black; text-align:center;font-weight:bold; font-size:19px;  font-family: "Times New Roman", Times, serif;">\n' +
                // 'Order Received.\n' +
                // '</td>\n' +
                // '</tr>\n' +
                // '<tr>\n' +
                // '<td\n' +
                // 'style="color:rgb(0,0,0); font-size:15px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                // 'Dear admin,\n' +
                // '</td>\n' +
                // '</tr>\n' +
                // '<tr>\n' +
                // '<td\n' +
                // 'style="color:rgb(0,0,0); font-size:14px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"; padding-top: 25px; line-height: 25px;">\n' +
                // 'You have received an order with the following details;\n' +
                // '</td>\n' +
                // '</tr>\n' +
                '<table style="width: 100%; margin: 0px; padding-top: 10px;">\n' +
                '<tr>\n' +
                '<th\n' +
                'style="color:#000000; padding: 10px; background-color: #ffffff; font-size:20px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Order Details\n' +
                '</th>\n' +
                '</tr>\n' +
                '</table>\n' +
                '<table\n' +
                'style="width: 100%; margin: 0px; padding-top: 10px; padding-bottom: 10px; border-bottom:1px solid #DBDBDB;">\n' +
                '<tr>\n' +
                '<td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Order Id:\n' +
                '</td>\n' +
                '<td\n' +
                'style="text-align: right; color:#4c4c4c; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                $scope.order.orderId + '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Order Date:\n' +
                '</td>\n' +
                '<td\n' +
                'style="text-align: right; color:#4c4c4c; padding-top: 6px;font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                $scope.order.orderDateTime + '</td>\n' +
                '</tr>\n' +
                '</table>\n' +
                '<table\n' +
                'style="width: 100%; margin: 0px; padding-top: 10px; padding-bottom: 10px; border-bottom:0px solid #DBDBDB;">\n' +
                '<tr>\n' +
                '<td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Order Price:\n' +
                '</td>\n' +
                '<td\n' +
                'style="text-align: right; color:#000000; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'RS' + $scope.order.orderAmount.toFixed(2) + '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Discounted Price:\n' +
                '</td>\n' +
                '<td\n' +
                'style="text-align: right; color:#000000; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'RS' + $scope.order.promoCodeDiscount.toFixed(2) + '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Delivery Price:\n' +
                '</td>';

            if ($scope.order.isDeliveryFree === false) {
                appendHtml = appendHtml + '<td\n' +
                    'style="text-align: right; color:#000000; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    'RS' + $scope.order.deliveryAmount.toFixed(2) + '</td>';
            } else {
                appendHtml = appendHtml + '<td\n' +
                    'style="text-align: right; color:#000000; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    'Free</td>';
            }

            appendHtml = appendHtml + '</tr><td\n' +
                'style="vertical-align: top; text-align: left; color:#4c4c4c; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Total Amount:\n' +
                '</td>\n' +
                '<td\n' +
                'style="text-align: right; color:#000000; font-weight: bold; padding-top: 6px; font-size:20px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'RS' + $scope.order.totalAmount.toFixed(2) + '</td>\n' +
                '</tr>\n';


            appendHtml = appendHtml + '' +
                '</table>\n' +
                '<table\n' +
                'style="width: 100%; margin: 0px; padding: 0px; padding-top: 10px; padding-bottom: 10px; border-bottom:1px solid #DBDBDB;">\n' +
                '<tr style="border-bottom: 1px solid #000;">\n' +
                '<th\n' +
                'style="text-align: left; color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Product Name\n' +
                '</th>\n' +
                '<th\n' +
                'style="color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Side Options Name\n' +
                '</th>\n' +
                '<th\n' +
                'style="color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Side Options Price\n' +
                '</th>\n' +
                '<th\n' +
                'style="color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Quantity\n' +
                '</th>\n' +
                '<th\n' +
                'style="text-align: right; color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Price\n' +
                '</th>\n' +
                '<th\n' +
                'style="text-align: right; color:#4C4C4C; padding-top: 6px; font-size:18px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Total Price\n' +
                '</th>\n' +
                '</tr>';
            for (var i = 0; i < $scope.order.products.length; i++) {
                var totalAmount = 0;
                var totalAmountProduct = 0;
                var sideOptions = [];
                var sideOptionsPrice = [];

                if ($scope.order.products[i].discountedPrice > 0) {
                    totalAmount = $scope.order.products[i].discountedPrice.toFixed(2);
                    totalAmountProduct = totalAmount;
                }

                if ($scope.order.products[i].promotionalPrice > 0) {
                    totalAmount = $scope.order.products[i].promotionalPrice.toFixed(2);
                    totalAmountProduct = totalAmount;
                } else {
                    totalAmount = $scope.order.products[i].price.toFixed(2);
                    totalAmountProduct = totalAmount;
                }

                for (var j = 0; j < $scope.order.products[i].sideOptions.length; j++) {
                    // sideOptions = [];
                    // sideOptionsPrice = [];
                    for (var x = 0; x < $scope.order.products[i].sideOptions[j].options.length; x++) {
                        sideOptions.push($scope.order.products[i].sideOptions[j].options[x].option);
                        sideOptionsPrice.push('RS' + $scope.order.products[i].sideOptions[j].options[x].price);
                        //if ($scope.order.products[i].sideOptions[j].options[x].price)
                        totalAmountProduct = parseFloat(totalAmountProduct) + $scope.order.products[i].sideOptions[j].options[x].price;
                    }
                }

                totalAmountProduct = totalAmountProduct * $scope.order.products[i].quantity;

                if (!sideOptions.length) {
                    sideOptions.push('N/A');
                }
                if (!sideOptionsPrice.length) {
                    sideOptionsPrice.push('N/A');
                }
                appendHtml = appendHtml + '<tr>\n' +
                    '<td\n' +
                    'style="text-align: left; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    $scope.order.products[i].name +
                    '</td>\n' +
                    '<td\n' +
                    'style="text-align: center; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";>\n' +
                    sideOptions.join() +
                    '</td>\n' +
                    '<td\n' +
                    'style="text-align: center; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";>\n' +
                    sideOptionsPrice.join() +
                    '</td>\n' +
                    '<td\n' +
                    'style="text-align: center; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";>\n' +
                    $scope.order.products[i].quantity +
                    '</td>\n' +
                    '<td\n' +
                    'style="text-align: right; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    'RS' + totalAmount +
                    '</td>\n' +
                    '<td\n' +
                    'style="text-align: right; color:#4C4C4C; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    'RS' + totalAmountProduct +
                    '</td>\n' +
                    '</tr>';
            }
            appendHtml = appendHtml + '</table>';
            appendHtml = appendHtml + '<table style="width: 100%; margin: 0px; padding-top: 10px;">\n' +
                '<tr>\n' +
                '<th\n' +
                'style="color:#000000; padding: 10px; background-color: #ffffff; font-size:20px; font-weight: bold; text-transform: uppercase; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                'Order Feedback\n' +
                '</th>\n' +
                '</tr>\n' +
                '</table>';

            for (var i = 0; i < $scope.rating.length; i++) {
                appendHtml = appendHtml + '<table\n' +
                    'style="width: 100%; margin: 0px; padding-top: 10px; padding-bottom: 10px; border-bottom:1px solid #DBDBDB;">\n' +
                    '<tr>\n' +
                    '<td\n' +
                    'style="vertical-align: top; text-align: left; color:#4c4c4c; padding-top: 6px; font-size:18px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                    $scope.rating[i].feedback || 'N/A' +
                    '</td>\n' +
                    '</tr>\n' +
                    '</table>';
            }
            appendHtml = appendHtml + '<tr>\n' +
                '<td\n' +
                'style="color:rgb(0,0,0); font-size:14px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"; padding-top: 39px; line-height: 20px;">\n' +
                'Thank You!\n' +
                '</td>\n' +
                '</tr>\n' +
                '</table>\n' +
                '</table> \n' +
                '</td>\n' +
                '</tr>\n' +
                '</table>\n' +
                '<table cellpadding="0" cellspacing="0" align="center" style="max-width:100%;">\n' +
                '<tr>\n' +
                '<td style="font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"; font-size:32px; padding:26px 0 26px 0; font-size:26px; padding:26px 0 26px 0;\n' +
                'font-weight:bold;"></td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td style="padding: 50px; width: 1000px; background-color:#0C6D7F;">\n' +
                '<table cellpadding="0" cellspacing="0" style="width:100%;">\n' +
                '<tr>\n' +
                '<td\n' +
                'style="padding-bottom:10px;text-align: center; color:rgba(0,0,0,0.7); font-size:14px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                '<div>\n' +
                '<a href="#">\n' +
                '<img\n' +
                'src="https://afroqliqstaging.s3.eu-west-2.amazonaws.com/profileImages/template/ico_facebook.png">\n' +
                '</a>\n' +
                '<a href="#">\n' +
                '<img src="https://afroqliqstaging.s3.eu-west-2.amazonaws.com/profileImages/template/ico_instagram.png"\n' +
                'style="margin-right: 10px;margin-left: 10px;">\n' +
                '</a>\n' +
                '<a href="#">\n' +
                '<img\n' +
                'src="https://afroqliqstaging.s3.eu-west-2.amazonaws.com/profileImages/template/ico_twitter.png">\n' +
                '</a>\n' +
                '</div>\n' +
                '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td style="text-align: center; padding-bottom:11px;align-items: center;">\n' +
                '<img src="https://infinitystaging.s3.me-south-1.amazonaws.com/output-onlinepngtools.png"\n' +
                'alt="" style="width:100px;">\n' +
                '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="align-items: center;text-align: center; padding-top:4px; font-size:14px; color:white;\n' +
                'font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">\n' +
                '<a href="#"\n' +
                'style="font-size:14px; color:white;\n' +
                'font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">PRIVACY POLICY</a> |\n' +
                '<a href="#"\n' +
                'style="font-size:14px; color:white;\n' +
                'font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif";">TERMS &amp; CONDITIONS</a>\n' +
                '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="text-align: center; color:white; font-size:14px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"; padding-top: 25px; line-height: 25px;">\n' +
                '&copy;2021 All Rights Reserved.\n' +
                '</td>\n' +
                '</tr>\n' +
                '<tr>\n' +
                '<td\n' +
                'style="text-align: center; color:white; font-size:14px; font-family:"SlateStd-Bk", "Lucida Grande", "Lucida Sans", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"; line-height: 25px;">\n' +
                'Infinity Limited is a private limited company incorporated and registered in England and\n' +
                'Wales with a company number 11180326. Our registered office address: 71-75 Shelton Street,\n' +
                'Covent Garden, London, England - WC2H 9JQ\n' +
                '</td>\n' +
                '</tr> \n' +
                '</table>\n' +
                '</td>\n' +
                '</tr>\n' +
                '</table>\n' +
                '</body>\n' +
                '</html>';
            popupWinindow.document.open();
            popupWinindow.document.write(appendHtml);
            popupWinindow.document.close();
        };

        $scope.printToCartPOS = function() {
            var popupWinindow = window.open('', '_blank', 'width=500,height=500,scrollbars=no,menubar=no,toolbar=no,location=no,status=no,titlebar=no');

            var style = '* {\n' +
                '    font-size: 12px;\n' +
                '    font-family: \'Times New Roman\';\n' +
                '}\n' +
                '\n' +
                'td,\n' +
                'th,\n' +
                'tr,\n' +
                'table {\n' +
                '    border-top: 1px solid black;\n' +
                '    border-collapse: collapse;\n' +
                '}\n' +
                '\n' +
                'td.description,\n' +
                'th.description {\n' +
                '    width: 85px;\n' +
                '    max-width: 85px;\n' +
                '}\n' +
                '\n' +
                'td.quantity,\n' +
                'th.quantity {\n' +
                '    width: 30px;\n' +
                '    max-width: 30px;\n' +
                '    word-break: break-all;\n' +
                '}\n' +
                '\n' +
                'td.price,\n' +
                'th.price {\n' +
                '    width: 100px;\n' +
                '    max-width: 100px;\n' +
                '    word-break: break-all;\n' +
                '}\n' +
                '\n' +
                '.centered {\n' +
                '    text-align: center;\n' +
                '    align-content: center;\n' +
                '}\n' +
                '\n' +
                '.ticket {\n' +
                '    width: 155px;\n' +
                '    max-width: 155px;\n' +
                '}\n' +
                '\n' +
                'img {\n' +
                '    max-width: inherit;\n' +
                '    width: inherit;\n' +
                '}\n' +
                '\n' +
                '@media print {\n' +
                '    .hidden-print,\n' +
                '    .hidden-print * {\n' +
                '        display: none !important;\n' +
                '    }\n' +
                '} .heading-class { font-weight: bold; font-size: 25px;}';

            var appendHtml = '<!DOCTYPE html>\n' +
                '<html lang="en">\n' +
                '    <head>\n' +
                '        <meta charset="UTF-8">\n' +
                '        <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
                '        <meta http-equiv="X-UA-Compatible" content="ie=edge">\n' +
                '        <link rel="stylesheet" href="style.css">\n' +
                '        <title>Receipt example</title>\n' +
                '        <style>' +
                style +
                '</style>' +
                '    </head>\n' +
                '    <body style="margin: 0px;" onload="window.print()">\n' +
                '        <div class="ticket">\n' +

                '            <p class="centered"> <span class="heading-class">INFINITY</span>\n' +
                '                <br>ORDER DETAILS \n<br><br>' +
                '                <br>ORDER ID : ' + $scope.order.orderId + '\n' +
                '                <br>ORDER DATE : ' + $scope.order.orderDateTime + '\n' +
                '                <br>ORDER PRICE : ' + 'RS' + $scope.order.orderAmount.toFixed(2) + '\n' +
                '                <br>DELIVERY FEE : ';

            if ($scope.order.isDeliveryFree === false) {
                appendHtml = appendHtml + 'RS' + $scope.order.deliveryAmount.toFixed(2);
            } else {
                appendHtml = appendHtml + ' Free';
            }

            appendHtml = appendHtml + '<br>DISCOUNT PRICE : ' + 'RS' + $scope.order.promoCodeDiscount.toFixed(2) + '\n' +
                '<br>TOTAL AMOUNT : ' + 'RS' + $scope.order.totalAmount.toFixed(2) + '\n';


            appendHtml = appendHtml + '<table>\n' +
                '<thead>\n' +
                '<tr>\n' +
                '<th class="quantity">Q.</th>\n' +
                '<th class="description">Description</th>\n' +
                '<th class="price">RS</th>\n' +
                '</tr>\n' +
                '</thead>\n' +
                '<tbody>\n';

            for (var i = 0; i < $scope.order.products.length; i++) {
                var totalAmount = 0,
                    collectiveAmount = 0;
                var sideOptions = [];
                var sideOptionsPrice = [];
                for (var j = 0; j < $scope.order.products[i].sideOptions.length; j++) {
                    // sideOptions = [];
                    // sideOptionsPrice = [];
                    for (var x = 0; x < $scope.order.products[i].sideOptions[j].options.length; x++) {
                        sideOptions.push($scope.order.products[i].sideOptions[j].options[x].option);
                        sideOptionsPrice.push('RS' + $scope.order.products[i].sideOptions[j].options[x].price);
                    }
                }
                if ($scope.order.products[i].discountedPrice > 0) {
                    totalAmount = $scope.order.products[i].discountedPrice.toFixed(2);
                    collectiveAmount = $scope.order.products[i].discountedPrice;
                }

                if ($scope.order.products[i].promotionalPrice > 0) {
                    totalAmount = $scope.order.products[i].promotionalPrice.toFixed(2);
                    collectiveAmount = $scope.order.products[i].promotionalPrice;
                } else {
                    totalAmount = $scope.order.products[i].price.toFixed(2);
                    collectiveAmount = $scope.order.products[i].price;
                }
                if (!sideOptions.length) {
                    sideOptions.push('N/A');
                }
                if (!sideOptionsPrice.length) {
                    sideOptionsPrice.push('N/A');
                }

                var description = $scope.order.products[i].name + ' - RS ' + totalAmount;

                if ($scope.order.products[i] && $scope.order.products[i].sideOptions.length) {

                    $scope.order.products[i].sideOptions.forEach(function(opt) {
                        if (opt.options && opt.options.length) {
                            description = description + '<br>' + opt.title + ' Options:';

                            opt.options.forEach(function(lowerOpt) {
                                if (lowerOpt.price)
                                    collectiveAmount = collectiveAmount + lowerOpt.price;

                                description = description + ' <br> ' + lowerOpt.option + ' - RS' + lowerOpt.price;
                            });
                        }
                    });
                }

                appendHtml = appendHtml + '<tr>\n' +
                    '<td class="quantity"\n>' +
                    $scope.order.products[i].quantity +
                    '</td>\n' +
                    '<td class="description"\n>' +
                    description +
                    '</td>\n' +
                    '<td class="price" \n>' +
                    'RS' + (collectiveAmount * $scope.order.products[i].quantity).toFixed(2) +
                    '</td>\n' +
                    '</tr>\n';
            }

            appendHtml = appendHtml +
                '</tbody>\n' +
                '</table>\n' +
                '<p class="centered">Thanks for your purchase!\n' +
                '</div>\n' +
                // '        <button id="btnPrint" class="hidden-print">Print</button>\n' +
                '<script src="script.js"></script>\n' +
                '</body>\n' +
                '</html>';
            popupWinindow.document.open();
            popupWinindow.document.write(appendHtml);
            popupWinindow.document.close();
        };

        if ($state.params.orderId) {
            usSpinnerService.spin('spinner-1');
            var params = {
                orderId: $state.params.orderId
            };
            $scope.orderCancel = false;
            $scope.orderReadForPickup = false;
            return orderService.orderDetails(params).then(function(res) {
                if (res.success == '1') {
                    $scope.order = res.data.order;

                    $scope.order.products.forEach(function(ord) {
                        ord.productTotal = 0;

                        if (ord.discountedPrice > 0) {
                            ord.productTotal = ord.discountedPrice;
                        }

                        if (ord.promotionalPrice > 0) {
                            ord.productTotal = ord.promotionalPrice;
                        } else {
                            ord.productTotal = ord.price;
                        }

                        if (ord.sideOptions) {
                            ord.sideOptions.forEach(function(side) {
                                if (side) {
                                    // if (side.price)
                                    // ord.productTotal = ord.productTotal + side.price;


                                    if (side.options) {
                                        side.options.forEach(function(optionSide) {
                                            if (optionSide.price)
                                                ord.productTotal = ord.productTotal + optionSide.price;
                                        });
                                    }
                                }

                            });
                        }
                        ord.productTotal = ord.productTotal * ord.quantity;
                    });

                    $scope.rating = res.data.ratings;
                    if (res.data.notification) {
                        var params = {
                            notificationId: res.data.notification._id
                        };
                        $scope.$parent.socket.emit(socketInfo.merchantNotificationRead, params, function(response) {
                            $scope.badgeCount = $scope.badgeCount;
                        });
                    }
                    $scope.order.orderDateTime = (moment($scope.order.orderDateTime * 1000).format('DD MMM, YYYY H:mm A', 'locale'));
                    if ([2, 3].indexOf(res.data.order.status) > -1) {
                        $scope.orderCancel = true;
                    } else {
                        $scope.orderCancel = false;
                    }
                    if ([2].indexOf(res.data.order.status) > -1) {
                        $scope.orderReadForPickup = true;
                    } else {
                        $scope.orderReadForPickup = false;
                    }

                    if ($scope.order.products.length > 0) {
                        angular.forEach($scope.order.products, function(value, key) {
                            if (value.promotionalPrice > 0) {
                                value.discountedPrice = 0;
                            }
                        });
                    }

                    usSpinnerService.stop('spinner-1');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Details');
                }
            });
        }

    });
})();