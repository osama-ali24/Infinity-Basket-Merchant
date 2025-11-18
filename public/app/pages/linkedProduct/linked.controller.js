/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('merchantLinked').controller('merchantLinkedProductController', merchantLinkedProductController);

    merchantLinkedProductController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'linkedProductServices', '$uibModal', 'usSpinnerService'];

    function merchantLinkedProductController($scope, toastr, $state, localStorageService, linkedProductServices, $uibModal, usSpinnerService) {
        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.products = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getLinkedProducts = getLinkedProducts;
        ctg.tableState = '';
        ctg.showingTotalEntries = 0;
        ctg.currentUser = localStorageService.get('user');
        ctg.noRecordFound = false;
        if ($state.params.categoryId) {
            ctg.categoryId = $state.params.categoryId;
        }
        ctg.categoryTitle = localStorageService.get('category');
        if (ctg.categoryTitle === null) {
            ctg.categoryTitle = 'Linked Products';
        }
        localStorageService.remove('category');

        function getLinkedProducts(tableState) {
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
            params.categoryId = ctg.categoryId;
            return linkedProductServices.getLinkedProducts(params).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.products = res.data.products;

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
                    toastr.error(res.message, 'Categories');
                }
            });
        }
        ctg.units = ['kg', 'litre', 'dozen', 'piece', 'unit', 'pound', 'gallon', 'ounce', 'box', 'gram', 'milliliter', 'pack'];
        ctg.editProductLinked = editProductLinked;
        function editProductLinked(item) {
            usSpinnerService.spin('spinner-1');
            linkedProductServices.getCategories().then(function(res) {
                if (res.success == '1') {
                    item.categories = res.data.categories;
                    item.units = ctg.units;
                    item.formTitle = 'Edit';
                    linkedProductServices.getLinkedProductById(item._id).then(function(res) {
                        if (res.success == '1') {
                            item.linked = res.data.product;

                            // item.linked.category = item.categories;

                            usSpinnerService.stop('spinner-1');
                            $uibModal.open({
                                controller: 'EditProductController',
                                controllerAs: 'edit',
                                windowClass: 'app-modal-window',
                                templateUrl: '../app/pages/product/linkedProductsDetail.html',
                                resolve: {
                                    key: function() {
                                        return item;
                                    }
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Product Category');
                        }
                    });
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Category');
                }
            });
        }
    }
})();
