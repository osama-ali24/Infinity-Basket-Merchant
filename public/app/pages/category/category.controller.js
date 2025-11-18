/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('merchantCategory').controller('merchantCategoryController', merchantCategoryController);

    merchantCategoryController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'categoryServices', '$uibModal', 'usSpinnerService'];

    function merchantCategoryController($scope, toastr, $state, localStorageService, categoryServices, $uibModal, usSpinnerService) {
        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.categories = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getCategories = getCategories;
        ctg.tableState = '';
        ctg.showingTotalEntries = 0;
        ctg.currentUser = localStorageService.get('user');
        ctg.noRecordFound = false;

        function getCategories(tableState) {
            ctg.tableState = tableState;
            usSpinnerService.spin('spinner-1');
            ctg.noDataFound = false;
            var pagination = tableState.pagination;
            var start = pagination.start || 0;
            var number = pagination.number || 10;
            var params = {
                offset: start,
                limit: number,
                searchText: ctg.search,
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
            return categoryServices.getCategories(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.categories = res.data.categories;

                    ctg.noRecordFound = false;
                    if (ctg.currentPage == 0) {
                        ctg.showingTotalEntries = res.data.categories.length;
                    } else {
                        ctg.showingTotalEntries = 1;
                        if (res.data.categories.length < ctg.itemsPerPage) {
                            ctg.showingTotalEntries = res.data.totalRecords;
                        } else {
                            ctg.showingTotalEntries = (res.data.categories.length * (ctg.currentPage + 1));
                        }
                    }
                    ctg.totalRecords = res.data.totalRecords;
                    if (res.data.categories < 1 && ctg.search == '') {
                        ctg.noDataFound = true;
                    } else if (ctg.search != '' && res.data.categories < 1) {
                        ctg.noRecordFound = true;
                    }
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Categories');
                }
            });
        }

        ctg.editCategoryListing = editCategoryListing;

        function editCategoryListing(item, formType) {
            if (formType == 'edit') {
                item.formTitle = 'Edit';
            } else {
                var item = {
                    name: ''
                };
            }
            $uibModal.open({
                controller: 'EditCategoryController',
                controllerAs: 'edit',
                windowClass: 'app-modal-window',
                templateUrl: '../app/pages/category/categoryDetails.html',
                resolve: {
                    key: function () {
                        return item;
                    }
                }
            });
        }

        ctg.viewLinkedProducts = viewLinkedProducts;

        function viewLinkedProducts(item) {
            localStorageService.set('category', item.name);
            $state.go('merchantLinked', {categoryId: item._id});
        }
    }

    angular.module('merchantCategory').controller('EditCategoryController', function ($scope, localStorageService, $uibModalInstance, $state, usSpinnerService, categoryServices, key, toastr) {
        var edit = this;
        edit.item = angular.copy(key);

        edit.getCategoriesList = function () {
            var params = {};
            if (edit.item.formTitle == 'Edit') {
                if (edit.item && edit.item.parent && edit.item.parent._id) {
                    edit.category = { _id : edit.item.parent._id }
                    params.categoryId = edit.item._id;
                }
            }

            return categoryServices.getCategoriesList(params).then(function (res) {
                edit.categories = res.data.categories;
            });
        }

        edit.getCategoriesList();

        edit.addEditCategory = function () {
           
            edit.errorTrue = false;
            if (edit.item.name === undefined || edit.item.name == '') {
                edit.errorTrue = true;
            }
            if (edit.errorTrue) {
                usSpinnerService.stop('spinner-1');
                return;
            }
            usSpinnerService.spin('spinner-1');
            var params = {
                name: edit.item.name,
            };
            if (edit.item.formTitle == 'Edit') {
                params.serviceUrl = 'merchant/categories/edit';
                params.isParentCategory = edit.item.isParentCategory || false;
                params.categoryId = edit.item._id;
                params.position = edit.item.position|| 1;
                console.log("body is" , edit.item)
                if (edit.category)
                    params.parentCategoryId = edit.category._id;
            } else {
                params.serviceUrl = 'merchant/categories/add';
                params.isParentCategory = edit.item.isParentCategory || false;
                params.position = edit.item.position|| 1;
                if (edit.category)
                    params.parentCategoryId = edit.category._id;
            }

            return categoryServices.editCategory(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    $uibModalInstance.close();
                    $state.reload();
                    toastr.success(res.message, 'Categories');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Categories');
                }
            });
        };
    });
})();
