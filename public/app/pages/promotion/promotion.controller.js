/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('merchantPromotion').controller('merchantPromotionController', merchantPromotionController);

    merchantPromotionController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'promotionServices', '$uibModal', 'usSpinnerService'];

    function merchantPromotionController($scope, toastr, $state, localStorageService, promotionServices, $uibModal, usSpinnerService) {
        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.promotions = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getPromotions = getPromotions;
        ctg.tableState = '';
        ctg.showingTotalEntries = 0;
        ctg.currentUser = localStorageService.get('user');
        ctg.noRecordFound = false;
        ctg.promoListingStatus = 0;
        ctg.filterListings = filterListings;

        function getPromotions(tableState) {
            ctg.tableState = tableState;
            usSpinnerService.spin('spinner-1');
            ctg.noDataFound = false;
            var pagination = tableState.pagination;
            var start = pagination.start || 0;
            var number = pagination.number || 10;
            var params = {
                offset: start,
                limit: number,
                status: ctg.promoListingStatus,
                searchText: ctg.search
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
            return promotionServices.getPromotions(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.promotions = res.data.products;

                    ctg.noRecordFound = false;
                    if (ctg.currentPage == 0) {
                        ctg.showingTotalEntries = res.data.products.length;
                    } else {
                        ctg.showingTotalEntries = 1;
                        if (res.data.products.length < ctg.itemsPerPage) {
                            ctg.showingTotalEntries = res.data.totalRecords;
                        } else {
                            ctg.showingTotalEntries = (res.data.products.length * (ctg.currentPage + 1));
                        }
                    }
                    ctg.totalRecords = res.data.totalRecords;
                    if (res.data.products < 1 && ctg.search == '') {
                        ctg.noDataFound = true;
                    } else if (ctg.search != '' && res.data.products < 1) {
                        ctg.noRecordFound = true;
                    }
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Promotions');
                }
            });
        }

        function filterListings(status) {
            ctg.promoListingStatus = parseInt(status);
            getPromotions(ctg.tableState);
        }

        ctg.editPromotionListing = editPromotionListing;

        function editPromotionListing(item, formType) {
            if (formType == 'edit') {
                item.formTitle = 'Edit';
            } else {
                item = {
                    label: '',
                    image: '',
                    discountPercentage: '',
                    startDate: '',
                    endDate: ''
                };
            }
            $uibModal.open({
                controller: 'promotionController',
                controllerAs: 'edit',
                windowClass: 'app-modal-window',
                templateUrl: '../app/pages/promotion/promotionDetails.html',
                resolve: {
                    key: function() {
                        return item;
                    }
                }
            });
        }

        ctg.deletePromotionListing = deletePromotionListing;

        function deletePromotionListing(item) {
            if (confirm('Are you sure want to archive promotion')) {
                return promotionServices.deletePromotion(item._id).then(function(res) {
                    if (res.success == '1') {
                        usSpinnerService.stop('spinner-1');
                        $state.reload();
                        toastr.success(res.message, 'Promotions');
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Promotions');
                    }
                });
            }
        }
    }

    angular.module('merchantPromotion').controller('promotionController', function($scope, localStorageService, $uibModalInstance, $state, usSpinnerService, promotionServices, key, toastr) {
        var edit = this;
        edit.item = angular.copy(key);
        // edit.todayDate = new Date().toISOString().split("T")[0];
        // Disable past dates from datepicker
        edit.myDate = new Date();
        edit.todayDate = new Date(
            this.myDate.getFullYear(),
            this.myDate.getMonth(),
            this.myDate.getDate()
        );
        $scope.showPromotionImagePreview = function(element) {
            edit.currentFile = element.files[0];

            if (edit.currentFile.type == 'image/png' || edit.currentFile.type == 'image/jpg' || edit.currentFile.type == 'image/jpeg') {
                if (edit.currentFile.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        edit.image_source = event.target.result;
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload Size');
                }
            } else {
                toastr.error('Only Image file type image is allowed.', 'Upload Type');
            }

        };

        edit.addEditPromotion = function() {
            edit.errorTrue = false;
            if (edit.item.label === undefined || edit.item.label == '') {
                edit.errorTrue = true;
            }
            if (edit.item.discountPercentage === undefined || edit.item.discountPercentage == '') {
                edit.errorTrue = true;
            }
            if (edit.item.startDate === undefined || edit.item.startDate == '') {
                edit.errorTrue = true;
            }
            if (edit.item.endDate === undefined || edit.item.endDate == '') {
                edit.errorTrue = true;
            }

            if (edit.errorTrue) {
                usSpinnerService.stop('spinner-1');
                return;
            }
            usSpinnerService.spin('spinner-1');
            var params = {
                label: edit.item.label,
                discountPercentage: parseInt(edit.item.discountPercentage),
                startDate: moment(edit.item.startDate).unix(),
                endDate: moment(edit.item.endDate).unix(),
            };
            if (edit.currentFile != undefined) {
                var fileFormData = new FormData();
                fileFormData.append('image', edit.currentFile);
                var paramLang = {
                    file: fileFormData
                };
                return promotionServices.uploadPromotionImage(paramLang).then(function(res) {
                    if (res.success == '1') {
                        params.image = res.data.url;
                        return promotionServices.editPromotion(params).then(function(res) {
                            if (res.success == '1') {
                                usSpinnerService.stop('spinner-1');
                                $uibModalInstance.close();
                                $state.reload();
                                toastr.success(res.message, 'Promotions');
                            } else {
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Promotions');
                            }
                        });
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Upload');
                    }
                });
            } else {
                usSpinnerService.stop('spinner-1');
                toastr.error('Promotion Image is required');
            }
        };
    });
})();