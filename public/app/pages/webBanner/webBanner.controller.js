/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('webBanner').controller('adminWebBannerController', adminWebBannerController);

    adminWebBannerController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'webBannerServices', '$uibModal', 'usSpinnerService', 'appSettings'];

    function adminWebBannerController($scope, toastr, $state, localStorageService, webBannerServices, $uibModal, usSpinnerService, appSettings) {
        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.banners = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getBanners = getBanners;
        ctg.tableState = '';
        ctg.showingTotalEntries = 0;
        ctg.currentUser = localStorageService.get('user');
        ctg.noRecordFound = false;
        ctg.bannerStatus = 1;
        ctg.filterListingCity = '';
        ctg.filterListingMerchant = '';
        ctg.filterListings = filterListings;

        function getBanners(tableState) {
            ctg.tableState = tableState;
            usSpinnerService.spin('spinner-1');
            ctg.noDataFound = false;
            var pagination = tableState.pagination;
            var start = pagination.start || 0;
            var number = pagination.number || 10;
            var params = {
                offset: start,
                limit: number,
                status: ctg.bannerStatus,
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
            return webBannerServices.getAllBanners(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.banners = res.data.webBanners;

                    ctg.noRecordFound = false;
                    if (ctg.currentPage == 0) {
                        ctg.showingTotalEntries = res.data.webBanners.length;
                    } else {
                        ctg.showingTotalEntries = 1;
                        if (res.data.webBanners.length < ctg.itemsPerPage) {
                            ctg.showingTotalEntries = res.data.totalRecords;
                        } else {
                            ctg.showingTotalEntries = (res.data.webBanners.length * (ctg.currentPage + 1));
                        }
                    }
                    ctg.totalRecords = res.data.totalRecords;
                    if (res.data.webBanners < 1 && ctg.search == '') {
                        ctg.noDataFound = true;
                    } else if (ctg.search != '' && res.data.webBanners < 1) {
                        ctg.noRecordFound = true;
                    }
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Banners');
                }
            }).catch(function(error) {
                usSpinnerService.stop('spinner-1');
            });
        }

        ctg.changeBannerStatus = changeBannerStatus;

        function changeBannerStatus(status, id) {
            if (confirm(appSettings.statusConfirm)) {
                var params = { _id: id, status: status };
                return webBannerServices.updateBannerStatus(params).then(function(res) {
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

        ctg.deleteBanner = deleteBanner;

        function deleteBanner(id) {
            if (confirm(appSettings.deleteBanner)) {
                var params = { _id: id };
                return webBannerServices.deleteBanner(params).then(function(res) {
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

        function filterListings(status) {
            ctg.bannerStatus = parseInt(status);
            getBanners(ctg.tableState);
        }

        ctg.addEditBanner = addEditBanner;

        function addEditBanner(item, formType) {
            if (formType == 'edit') {
                item.formTitle = 'Edit';
            } else {
                item = {
                    formTitle: 'Add',
                    type: 1,
                    startDate: 0,
                    endDate: 0,
                    url: '',
                    status: 1
                };
            }

            $uibModal.open({
                controller: 'addEditBannerController',
                controllerAs: 'edit',
                windowClass: 'app-modal-window',
                templateUrl: '../app/pages/webBanner/addEditBanner.html',
                backdrop: 'static',
                resolve: {
                    key: function() {
                        return item;
                    }
                }
            });
        }
    }

    angular.module('webBanner').controller('addEditBannerController', function($scope, $uibModalInstance, $state, usSpinnerService, webBannerServices, key, toastr) {
        var edit = this;
        edit.item = angular.copy(key);
        edit.buttonTitle = 'Save';
        if (edit.item._id) {
            edit.buttonTitle = 'Update';
            edit.item.startDate = moment(edit.item.startDate * 1000);
            edit.item.endDate = moment(edit.item.endDate * 1000);
            edit.item.type = edit.item.type;
            if (edit.item.type == 1) {
                edit.adDimensions = '1920X600';
            }
        } else {
            edit.item.type = 1;
            edit.item.startDate = moment().add(1, 'day');
            edit.item.endDate = moment().add(1, 'week');
            edit.adDimensions = '1600X800';
        }

        edit.item.bannerTypes = [
            { _id: 1, name: 'Image' },
            { _id: 2, name: 'Video' },
        ];

        // Disable past dates from datepicker
        edit.myDate = new Date();
        edit.todayDate = new Date(
            edit.myDate.getFullYear(),
            edit.myDate.getMonth(),
            edit.myDate.getDate()
        );

        // edit.todayDate = new Date().toISOString().split("T")[0];
        $scope.showBannerImagePreview = function(element) {
            edit.currentFile = element.files[0];
            console.log(edit.currentFile);
            if (edit.currentFile.type == 'image/png' || edit.currentFile.type == 'image/jpg' || edit.currentFile.type == 'image/jpeg') {
                if (edit.currentFile.size <= 4000000) {
                    var reader = new FileReader();
                    reader.onload = function(event) {
                        edit.item.url = event.target.result;

                        var fileFormData = new FormData();
                        fileFormData.append('image', edit.currentFile);
                        var paramLang = { file: fileFormData };

                        var i = new Image();
                        i.src = edit.item.url;
                        i.onload = function() {
                            if (edit.item.type === 1) {
                                // if (i.width !== 1920 && i.height !== 600) {
                                //     toastr.error('Image dimensions must be 1920X600.', 'Upload Dimensions');
                                //     edit.dimensionError = true;
                                // } else {
                                //     if (edit.dimensionError) {
                                //         return false;
                                //     }
                                    usSpinnerService.spin('spinner-1');
                                    console.log('da',paramLang)
                                    webBannerServices.uploadPromotionImage(paramLang).then(function(res) {
                                        if (res.success == '1') {
                                            edit.item.url = res.data.url;
                                            usSpinnerService.stop('spinner-1');
                                            // $scope.$apply();
                                        } else {
                                            if (res.response == 401) {
                                                $state.go('login');
                                            }
                                            usSpinnerService.stop('spinner-1');
                                            toastr.error(res.message, 'Upload');
                                        }
                                    });
                                // }
                            }
                        };
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 4MB.', 'Upload Size');
                }
            } else {
                toastr.error('Only Image file type image is allowed.', 'Upload Type');
            }

        };

        edit.onTypeChange = function() {
            if (edit.item.type == 1) {
                edit.adDimensions = '1600X800';
            } else if (edit.item.type == 2) {
                edit.adDimensions = '1280X1920';
            } else if (edit.item.type == 3) {
                edit.adDimensions = '1600X400';
            }
        };

        edit.addEditBanner = function() {
            console.log('Button Clicked');
            edit.errorTrue = false;
            edit.errorUrlTrue = false;
            if ((edit.item.startDate === undefined || edit.item.startDate == '')) {
                toastr.error('Start date is required', 'Banners');
                edit.errorTrue = true;
            }

            if (edit.item.endDate === undefined || edit.item.endDate == '') {
                toastr.error('End date is required', 'Banners');
                edit.errorTrue = true;
            }

            if (edit.item.type === undefined || edit.item.type == '') {
                toastr.error('Banner Type is required', 'Banners');
                edit.errorTrue = true;
            }

            if (edit.item.url === undefined || edit.item.url == '') {
                if (edit.item.type === 1) {
                    toastr.error('Banner Image is required', 'Banners');
                } else {
                    toastr.error('Banner Video is required', 'Banners');
                }
                edit.errorTrue = true;
            }

            var checkTodayDate = moment();
            var startDateCheck = moment(edit.item.startDate);
            if (!checkTodayDate.isBefore(startDateCheck) && checkTodayDate.isSame(startDateCheck)) {
                toastr.error('Start date must be greater than today date', 'Banners');
                edit.errorTrue = true;
            }

            var endDateCheck = moment(edit.item.endDate);
            if (!checkTodayDate.isBefore(endDateCheck) && checkTodayDate.isSame(endDateCheck)) {
                toastr.error('Start date must be greater than end date', 'Banners');
                edit.errorTrue = true;
            }

            if (endDateCheck.isBefore(startDateCheck)) {
                toastr.error('Start date must be less than end date', 'Banners');
                edit.errorTrue = true;
            }
            if (edit.errorTrue) {
                return;
            }

            usSpinnerService.spin('spinner-1');
            var params = {
                // type: parseInt(edit.item.type),
                // startDate: moment(edit.item.startDate).startOf('day').unix(),
                // endDate: moment(edit.item.endDate).endOf('day').unix(),
                url: edit.item.url,
                serviceUrl: 'web-banner/add',
            };

            if (edit.item._id) {
                params._id = edit.item._id;
                // params.serviceUrl = 'admin/web-banner/update';
            }

            return webBannerServices.createBanner(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    $uibModalInstance.close();
                    $state.reload();
                    toastr.success(res.message, 'Banners');
                } else {
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Banners');
                }
            });
        };

        $scope.showBannerVideo = function(element) {
            edit.currentFile = element.files[0];
            console.log(edit.currentFile);
            console.log(edit.currentFile.type.indexOf('video/'));
            if (edit.currentFile.type.indexOf('video/') !== -1) {
                if (edit.currentFile.size <= 15000000) {
                    var reader = new FileReader();
                    reader.onload = function(event) {
                        var fileFormData = new FormData();
                        fileFormData.append('video', edit.currentFile);
                        var paramLang = { file: fileFormData };
                        webBannerServices.uploadBannerVideo(paramLang).then(function(res) {
                            usSpinnerService.stop('spinner-1');
                            if (res.success == '1') {
                                edit.item.url = res.data.url;
                                $scope.$apply();
                            } else {
                                if (res.response == 401) {
                                    $state.go('login');
                                }
                                toastr.error(res.message, 'Upload');
                            }
                        });
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                    usSpinnerService.spin('spinner-1');
                } else {
                    toastr.error('Video must be less than 15MB.', 'Upload Size');
                }
            } else {
                toastr.error('Only Video file type is allowed.', 'Upload Type');
            }
        };
    });
})();
