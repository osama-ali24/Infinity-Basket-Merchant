/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('merchantProduct').controller('merchantProductController', merchantProductController);

    merchantProductController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'productService', '$uibModal', 'usSpinnerService'];

    function merchantProductController($scope, toastr, $state, localStorageService, productService, $uibModal, usSpinnerService) {
        // var customUpload = 0;

        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.search = '';
        ctg.merchantProducts = [];
        ctg.order = {};
        ctg.show = '';
        ctg.statusValue = '';
        ctg.getProductsMerchant = getProductsMerchant;
        ctg.tableState = '';
        ctg.showingTotalEntries = 0;
        ctg.currentUser = localStorageService.get('user');
        ctg.noRecordFound = false;

        function getProductsMerchant(tableState) {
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
            return productService.getProducts(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords / ctg.itemsPerPage);
                    ctg.merchantProducts = res.data.products;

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
                    toastr.error(res.message, 'Product');
                }
            });
        }

        ctg.units = ['kg', 'l', 'dozen', 'piece', 'pc', 'pcs', 'unit', 'pound', 'gallon', 'ounce', 'box', 'gram', 'ml', 'm', 'pack', 'plate', 'sachet', 'bag', 'drum', 'tin', 'bottle', 'milliliter'];

        ctg.editProductListing = editProductListing;

        function editProductListing(item, formType) {
            usSpinnerService.spin('spinner-1');
            if (formType == 'edit') {
                item.formTitle = 'Edit';
                item.units = ctg.units;
                item.popUnit = item.unit;
                item.linked = '';
                item.sideOptions = item.sideOptions;
                productService.getPromotionsCategories().then(function (res) {
                    if (res.success == '1') {
                        item.categories = res.data.categories;
                        item.promotions = res.data.promotions;
                        usSpinnerService.stop('spinner-1');
                        var modalInstance = $uibModal.open({
                            controller: 'EditProductController',
                            controllerAs: 'edit',
                            windowClass: 'app-modal-window',
                            templateUrl: '../app/pages/product/productDetails.html',
                            resolve: {
                                key: function () {
                                    return item;
                                }
                            }
                        });

                        modalInstance.result.then(function () {
                            getProductsMerchant(ctg.tableState);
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
                productService.getPromotionsCategories().then(function (res) {
                    if (res.success == '1') {
                        var item = {
                            name: '',
                            popUnit: '',
                            category: '',
                            popSubCategory: '',
                            stockAvailable: '',
                            discountedPrice: '',
                            linked: '',
                        };
                        item.categories = res.data.categories;
                        item.units = ctg.units;
                        item.promotions = res.data.promotions;
                        usSpinnerService.stop('spinner-1');
                        $uibModal.open({
                            controller: 'EditProductController',
                            controllerAs: 'edit',
                            windowClass: 'app-modal-window',
                            templateUrl: '../app/pages/product/productDetails.html',
                            resolve: {
                                key: function () {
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
            }
        }

        ctg.bulkUploadPopup = bulkUploadPopup;

        function bulkUploadPopup() {
            usSpinnerService.spin('spinner-1');
            productService.getPromotionsCategories().then(function (res) {
                if (res.success == '1') {
                    var item = {
                        category: ''
                    };
                    item.categories = res.data.categories;
                    usSpinnerService.stop('spinner-1');
                    $uibModal.open({
                        controller: 'bulkUploadController',
                        controllerAs: 'bulk',
                        windowClass: 'app-modal-window',
                        templateUrl: '../app/pages/product/bulkUpload.html',
                        resolve: {
                            key: function () {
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
        }
    }

    angular.module('merchantProduct').controller('EditProductController', function ($uibModal, $scope, localStorageService, $uibModalInstance, $state, usSpinnerService, productService, key, toastr) {
        var edit = this;
        edit.item = angular.copy(key);
        edit.item.searchTerm = "";
        edit.item.discountedPrice = edit.item.discountedPrice;
        edit.priceMessage = false;
        edit.currentUser = localStorageService.get('user');

        edit.options = [{
                'id': '1',
                'value': 'Single Option'
            },
            {
                'id': '2',
                'value': 'Multiple Options'
            }
        ];

        if (edit.item.formTitle == 'Edit' && edit.item.linked == '') {
            if (edit.item.sideOptions.length > 0) {
                edit.sideOptions = edit.item.sideOptions;
            } else {
                edit.sideOptions = [];
            }
        } else {
            edit.sideOptions = [];
        }

        if (edit.sideOptions.length > 0) {
            angular.forEach(edit.sideOptions, function (value, key) {
                angular.forEach(value.options, function (option) {
                    if (option.hasOwnProperty('isArchive')) {
                        if (option.isArchive == true) {
                            option.isArchive = false;
                        } else if (option.isArchive == false) {
                            option.isArchive = true;
                        }
                    }
                });
            });
        }

        setTimeout(() => {
            $('#input-md-select-header').find('input').click(function (ev) {
                ev.stopPropagation();
            });

            $('#input-md-select-header').find('input').on('keydown', function (ev) {
                ev.stopPropagation();
            });

        }, 1000);

        // If Viewing linked products

        if (edit.item.linked != '') {
            edit.tempUnits = edit.item.units;
            edit.tempCat = edit.item.categories;
            edit.item = edit.item.linked;
            edit.sideOptions = edit.item.sideOptions;
            edit.item.units = edit.tempUnits;
            edit.item.categories = edit.tempCat;
            edit.item.popUnit = edit.item.unit;
            edit.item.category = edit.item.category;
            edit.item.formTitle = 'Edit';
            edit.item.promotionId = edit.item.promotionId;
        }

        edit.optionCount = 0;
        edit.productCount = 0;

        function combinations(array) {
            return new Array(1 << array.length).fill().map(
                (e1, i) => array.filter((e2, j) => i & 1 << j));
        }

        function permute(permutation) {
            var length = permutation.length,
                result = [permutation.slice()],
                c = new Array(length).fill(0),
                i = 1,
                k, p;

            while (i < length) {
                if (c[i] < i) {
                    k = i % 2 && c[i];
                    p = permutation[i];
                    permutation[i] = permutation[k];
                    permutation[k] = p;
                    ++c[i];
                    i = 1;
                    result.push(permutation.slice());
                } else {
                    c[i] = 0;
                    ++i;
                }
            }
            return result;
        }

        function calculateAllCombinations(myArray) {
            var allValues = combinations(myArray)

            var response = allValues

            for (let v of allValues) {
                response = response.concat(permute(v))
            }

            //Return removed duplicates
            return Array.from(new Set(response.map(JSON.stringify)), JSON.parse)

        }


        edit.changeView = function () {

            if (edit.item.searchTerm.length >= 2) {
                var results = [];

                edit.tempArray = edit.item.categories;

                var array = edit.tempArray;

                var key = edit.item.searchTerm.toLowerCase();
                for (var i = 0; i < array.length; i++) {
                    let search = array[i].name;

                    search = search.replace(/[^a-zA-Z ]/g, "");
                    search = search.trim().toLowerCase();

                    let searchArray = search.split(' ');

                    if (searchArray.length > 1) {

                        searchArray = calculateAllCombinations(searchArray);

                        searchArray = searchArray.map(data => {
                            return data.join(' ')
                        }).filter(data => { return data !== ''; });

                        for (var j = 0; j < searchArray.length; j++) {
                            let element = searchArray[j];
                            if (element.indexOf(key) == 0) {
                                results.push(array[i]);
                                break;
                            }
                        }

                    } else {
                        if (search.indexOf(key) == 0) {
                            results.push(array[i]);
                        }
                    }
                }

                edit.tempArray = results;
            }

            if (edit.item.searchTerm.length == 0) {
                edit.tempArray = edit.item.categories;
            }
        };

        edit.customUploadSection = function () {
            $('.layout-container').css({
                'display': 'block'
            });
        };

        $scope.addNewProduct = function () {
            edit.sideOptions.push({
                title: '',
                select: 1,
                options: [{
                    option: '',
                    price: 0
                }],
            });
        };

        $(document).bind('click', function (event) {
            $('.md-select-menu-container.md-active').hide();
        });

        $scope.removeProduct = function (index) {
            // remove the row specified in index
            edit.sideOptions.splice(index, 1);
        };

        $scope.addNewOption = function (options) {
            options.push({
                option: '',
                price: 0
            });
        };

        $scope.removeOption = function (options, index) {
            // remove the row specified in index
            options.splice(index, 1);
        };

        setTimeout(function () {
            $('.layout-container').css({
                'display': 'block'
            });
        }, 500);


        $scope.showProductImagePreview = function (element, index) {
            var reader = null;
            if (index === 1) {
                edit.currentFile = element.files[0];
                if (edit.currentFile.type == 'image/png' || edit.currentFile.type == 'image/jpg' || edit.currentFile.type == 'image/jpeg') {
                    if (edit.currentFile.size <= 2000000) {
                        reader = new FileReader();

                        reader.onload = function (event) {
                            edit.image_source = event.target.result;
                            $scope.$apply();
                        };
                        // when the file is read it triggers the onload event above.
                        reader.readAsDataURL(element.files[0]);
                    } else {
                        toastr.error('image', 'Only less than 2MB image is allowed.');
                    }
                } else {
                    toastr.error('Image', 'Only Png, JPG, JPEG images allowed');
                }
            } else if (index === 2) {
                edit.currentFile1 = element.files[0];
                if (edit.currentFile1.type == 'image/png' || edit.currentFile1.type == 'image/jpg' || edit.currentFile1.type == 'image/jpeg') {
                    if (edit.currentFile1.size <= 2000000) {
                        reader = new FileReader();

                        reader.onload = function (event) {
                            edit.image_source1 = event.target.result;
                            $scope.$apply();
                        };
                        // when the file is read it triggers the onload event above.
                        reader.readAsDataURL(element.files[0]);
                    } else {
                        toastr.error('image', 'Only less than 2MB image is allowed.');
                    }
                } else {
                    toastr.error('Image', 'Only Png, JPG, JPEG images allowed');
                }
            } else if (index === 3) {
                edit.currentFile2 = element.files[0];
                if (edit.currentFile2.type == 'image/png' || edit.currentFile2.type == 'image/jpg' || edit.currentFile2.type == 'image/jpeg') {
                    if (edit.currentFile2.size <= 2000000) {
                        reader = new FileReader();

                        reader.onload = function (event) {
                            edit.image_source2 = event.target.result;
                            $scope.$apply();
                        };
                        // when the file is read it triggers the onload event above.
                        reader.readAsDataURL(element.files[0]);
                    } else {
                        toastr.error('image', 'Only less than 2MB image is allowed.');
                    }
                } else {
                    toastr.error('Image', 'Only Png, JPG, JPEG images allowed');
                }
            } else if (index === 4) {
                edit.currentFile3 = element.files[0];
                if (edit.currentFile3.type == 'image/png' || edit.currentFile3.type == 'image/jpg' || edit.currentFile3.type == 'image/jpeg') {
                    if (edit.currentFile3.size <= 2000000) {
                        reader = new FileReader();

                        reader.onload = function (event) {
                            edit.image_source3 = event.target.result;
                            $scope.$apply();
                        };
                        // when the file is read it triggers the onload event above.
                        reader.readAsDataURL(element.files[0]);
                    } else {
                        toastr.error('image', 'Only less than 2MB image is allowed.');
                    }
                } else {
                    toastr.error('Image', 'Only Png, JPG, JPEG images allowed');
                }
            }

        };

        edit.catalogUpload = function () {
            $uibModalInstance.close();
            var catalog = this;
            catalog.item = angular.copy(key);
            usSpinnerService.spin('spinner-1');

            // API call for getting catalog imgs
            productService.getCatalogImages({
                searchText: ''
            }).then(function (res) {
                usSpinnerService.stop('spinner-1');
                if (res.success == '1') {
                    catalog.item.imgs = res.data.catalougeImages;
                    $uibModal.open({
                        controller: 'CatalogImgController', // new controller create
                        controllerAs: 'catalogs',
                        windowClass: 'app-modal-window',
                        size: 'lg',
                        backdrop: 'static',
                        templateUrl: '../app/pages/product/catalogImgs.html',
                        resolve: {
                            key: function () {
                                return catalog;
                            }
                        }
                    });
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'CatalogImgs');
                }
            });
        };

        edit.addEditProduct = function () {
            edit.productSubmit = true;
            edit.errorTrue = false;
            if (edit.item.name === undefined || edit.item.name == '') {
                edit.errorTrue = true;
            }
            if (edit.item.popUnit === undefined || edit.item.popUnit === '') {
                edit.errorTrue = true;
            }
            if (edit.item.category === undefined || edit.item.category === '') {
                edit.errorTrue = true;
            }
            if (edit.item.price === undefined || edit.item.price === '') {
                edit.errorTrue = true;
            }
            if (edit.item.stockAvailable === undefined || edit.item.stockAvailable === '') {
                edit.errorTrue = true;
            }
            if (edit.item.description === undefined || edit.item.description === '') {
                edit.errorTrue = true;
            }
            if (parseInt(edit.item.price) < parseInt(edit.item.discountedPrice)) {
                edit.priceMessage = true;
                edit.errorTrue = true;
            } else {
                edit.priceMessage = false;
            }

            if (edit.sideOptions.length > 0) {
                angular.forEach(edit.sideOptions, function (value, key) {
                    if (value.title == '' || value.title === undefined) {
                        edit.errorTrue = true;
                        return;
                    }
                    angular.forEach(value.options, function (option) {
                        if (option.option == '' || option.option === undefined) {
                            edit.errorTrue = true;
                            return;
                        }
                        if (edit.item.formTitle != 'Edit') {
                            if (option.hasOwnProperty('isArchive')) {
                                delete option.isArchive;
                            }
                        }
                    });
                });
            }

            if (edit.errorTrue) {
                usSpinnerService.stop('spinner-1');
                return;
            }

            usSpinnerService.spin('spinner-1');

            edit.copiedSideOptions = angular.copy(edit.sideOptions);
            if (edit.copiedSideOptions.length > 0) {
                angular.forEach(edit.copiedSideOptions, function (value, key) {
                    angular.forEach(value.options, function (option) {
                        if (option.hasOwnProperty('isArchive')) {
                            if (option.isArchive == true) {
                                option.isArchive = false;
                            } else if (option.isArchive == false) {
                                option.isArchive = true;
                            }
                        }
                    });
                });
            }

            var params = {
                    name: edit.item.name,
                    unit: edit.item.popUnit,
                    price: edit.item.price ? parseFloat(edit.item.price).toFixed(2) : 0.00,
                    stockAvailable: edit.item.stockAvailable,
                    category: edit.item.category._id ? edit.item.category._id : edit.item.category,
                    quantityInUnit: edit.item.quantityInUnit,
                    sideOptions: edit.copiedSideOptions,
                    description: edit.item.description,
                    promotionId: edit.item.promotionId,
                    isAgeRestricted: edit.item.isAgeRestricted,
                },
                imageArray = [];
            params.discountedPrice = edit.item.discountedPrice ? parseFloat(edit.item.discountedPrice).toFixed(2) : 0.00;
            if (edit.item.formTitle == 'Edit') {
                params.productId = edit.item._id;
                if (edit.currentFile != undefined) {
                    var fileFormData = new FormData();
                    fileFormData.append('image', edit.currentFile);
                    return uploadImage(fileFormData, imageArray).then(function () {
                        if (edit.currentFile1 != undefined) {
                            fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile1);
                            return uploadImage(fileFormData, imageArray).then(function () {
                                if (edit.currentFile2 != undefined) {
                                    fileFormData = new FormData();
                                    fileFormData.append('image', edit.currentFile2);
                                    return uploadImage(fileFormData, imageArray).then(function () {
                                        if (edit.currentFile3 != undefined) {
                                            fileFormData = new FormData();
                                            fileFormData.append('image', edit.currentFile3);
                                            return uploadImage(fileFormData, imageArray).then(function () {
                                                // params.image = imageArray;
                                                params.serviceUrl = 'merchant/products/edit';
                                                var imagesFetch = edit.item.image;
                                                if (imagesFetch.length === 1) {
                                                    imagesFetch.splice(0, 1);
                                                    imagesFetch.forEach(function (element) {
                                                        imageArray.push(element);
                                                    });
                                                } else if (imagesFetch.length === 2) {
                                                    imagesFetch.splice(0, 2);
                                                    imagesFetch.forEach(function (element) {
                                                        imageArray.push(element);
                                                    });
                                                } else if (imagesFetch.length === 3) {
                                                    imagesFetch.splice(0, 3);
                                                    imagesFetch.forEach(function (element) {
                                                        imageArray.push(element);
                                                    });
                                                } else if (imagesFetch.length === 4) {
                                                    imagesFetch.splice(0, 4);
                                                    imagesFetch.forEach(function (element) {
                                                        imageArray.push(element);
                                                    });
                                                }

                                                params.image = imageArray;

                                                return productService.editProduct(params).then(function (res) {
                                                    if (res.success == '1') {
                                                        usSpinnerService.stop('spinner-1');
                                                        $uibModalInstance.close();
                                                        // $state.reload();
                                                        toastr.success(res.message, 'Product');
                                                    } else {
                                                        usSpinnerService.stop('spinner-1');
                                                        toastr.error(res.message, 'Product');
                                                    }
                                                });
                                            });
                                        }

                                        params.serviceUrl = 'merchant/products/edit';
                                        var imagesFetch = edit.item.image;
                                        if (imagesFetch.length === 1) {
                                            imagesFetch.splice(0, 1);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 2) {
                                            imagesFetch.splice(0, 2);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 3) {
                                            imagesFetch.splice(0, 3);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 4) {
                                            imagesFetch.splice(0, 3);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        }

                                        params.image = imageArray;
                                        return productService.editProduct(params).then(function (res) {
                                            if (res.success == '1') {
                                                usSpinnerService.stop('spinner-1');
                                                $uibModalInstance.close();
                                                // $state.reload();
                                                toastr.success(res.message, 'Product');
                                            } else {
                                                usSpinnerService.stop('spinner-1');
                                                toastr.error(res.message, 'Product');
                                            }
                                        });
                                    });
                                }
                                // else {
                                params.serviceUrl = 'merchant/products/edit';
                                var imagesFetch = edit.item.image;
                                if (imagesFetch.length === 1) {
                                    imagesFetch.splice(0, 1);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 2) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 3) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 4) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                }

                                params.image = imageArray;

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        // $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                                // }
                            });
                        } else if (edit.currentFile2 != undefined) {
                            var fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile2);
                            return uploadImage(fileFormData, imageArray).then(function () {
                                if (edit.currentFile3 != undefined) {
                                    fileFormData = new FormData();
                                    fileFormData.append('image', edit.currentFile3);

                                    return uploadImage(fileFormData, imageArray).then(function () {
                                        // params.image = imageArray;
                                        params.serviceUrl = 'merchant/products/edit';
                                        var imagesFetch = edit.item.image;
                                        if (imagesFetch.length === 1) {
                                            imagesFetch.splice(0, 1);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 2) {
                                            imagesFetch.splice(0, 2);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 3) {
                                            imagesFetch.splice(0, 3);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        } else if (imagesFetch.length === 4) {
                                            imagesFetch.splice(0, 3);
                                            imagesFetch.forEach(function (element) {
                                                imageArray.push(element);
                                            });
                                        }

                                        params.image = imageArray;

                                        return productService.editProduct(params).then(function (res) {
                                            if (res.success == '1') {
                                                usSpinnerService.stop('spinner-1');
                                                $uibModalInstance.close();
                                                // $state.reload();
                                                toastr.success(res.message, 'Product');
                                            } else {
                                                usSpinnerService.stop('spinner-1');
                                                toastr.error(res.message, 'Product');
                                            }
                                        });
                                    });
                                }
                                params.serviceUrl = 'merchant/products/edit';
                                var imagesFetch = edit.item.image;
                                if (imagesFetch.length === 1) {
                                    imagesFetch.splice(0, 1);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 2) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 3) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 4) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                }

                                params.image = imageArray;

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        // $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                            });
                        } else if (edit.currentFile3 != undefined) {
                            fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile3);

                            return uploadImage(fileFormData, imageArray).then(function () {
                                // params.image = imageArray;
                                params.serviceUrl = 'merchant/products/edit';
                                var imagesFetch = edit.item.image;
                                if (imagesFetch.length === 1) {
                                    imagesFetch.splice(0, 1);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 2) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 3) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                } else if (imagesFetch.length === 4) {
                                    imagesFetch.splice(0, 2);
                                    imagesFetch.forEach(function (element) {
                                        imageArray.push(element);
                                    });
                                }

                                params.image = imageArray;

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        // $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                            });
                        }

                        params.serviceUrl = 'merchant/products/edit';
                        var imagesFetch = edit.item.image;
                        if (imagesFetch.length === 1) {
                            imagesFetch.splice(0, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });
                        } else if (imagesFetch.length === 2) {
                            imagesFetch.splice(0, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });
                        } else if (imagesFetch.length === 3) {
                            imagesFetch.splice(0, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });
                        } else if (imagesFetch.length === 4) {
                            imagesFetch.splice(0, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });
                        }

                        params.image = imageArray;

                        return productService.editProduct(params).then(function (res) {
                            if (res.success == '1') {
                                usSpinnerService.stop('spinner-1');
                                $uibModalInstance.close();
                                // $state.reload();
                                toastr.success(res.message, 'Product');
                            } else {
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Product');
                            }
                        });
                    });
                } else {
                    // if (edit.item.image.length === 0) {
                    //     usSpinnerService.stop('spinner-1');
                    //     toastr.error('Product Image is required', 'Upload');
                    // }

                    if (edit.currentFile1 != undefined) {
                        fileFormData = new FormData();
                        fileFormData.append('image', edit.currentFile1);
                        return uploadImage(fileFormData, imageArray).then(function () {
                            if (edit.currentFile2 != undefined) {
                                fileFormData = new FormData();
                                fileFormData.append('image', edit.currentFile2);
                                return uploadImage(fileFormData, imageArray).then(function () {
                                    if (edit.currentFile3 != undefined) {
                                        fileFormData = new FormData();
                                        fileFormData.append('image', edit.currentFile3);
                                        return uploadImage(fileFormData, imageArray).then(function () {
                                            // params.image = imageArray;
                                            params.serviceUrl = 'merchant/products/edit';
                                            var imagesFetch = edit.item.image;
                                            if (imagesFetch.length === 1) {
                                                imagesFetch.splice(0, 1);
                                                imagesFetch.forEach(function (element) {
                                                    imageArray.push(element);
                                                });
                                            } else if (imagesFetch.length === 2) {
                                                imagesFetch.splice(0, 2);
                                                imagesFetch.forEach(function (element) {
                                                    imageArray.push(element);
                                                });
                                            } else if (imagesFetch.length === 3) {
                                                imagesFetch.splice(0, 3);
                                                imagesFetch.forEach(function (element) {
                                                    imageArray.push(element);
                                                });
                                            } else if (imagesFetch.length === 4) {
                                                imagesFetch.splice(0, 3);
                                                imagesFetch.forEach(function (element) {
                                                    imageArray.push(element);
                                                });
                                            }

                                            params.image = imageArray;

                                            return productService.editProduct(params).then(function (res) {
                                                if (res.success == '1') {
                                                    usSpinnerService.stop('spinner-1');
                                                    $uibModalInstance.close();
                                                    $state.reload();
                                                    toastr.success(res.message, 'Product');
                                                } else {
                                                    usSpinnerService.stop('spinner-1');
                                                    toastr.error(res.message, 'Product');
                                                }
                                            });
                                        });
                                    }

                                    params.serviceUrl = 'merchant/products/edit';
                                    var imagesFetch = edit.item.image;
                                    if (imagesFetch.length === 1) {
                                        imagesFetch.splice(0, 1);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    } else if (imagesFetch.length === 2) {
                                        imagesFetch.splice(0, 2);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    } else if (imagesFetch.length === 3) {
                                        imagesFetch.splice(0, 2);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    } else if (imagesFetch.length === 4) {
                                        imagesFetch.splice(0, 2);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    }

                                    params.image = imageArray;
                                    return productService.editProduct(params).then(function (res) {
                                        if (res.success == '1') {
                                            usSpinnerService.stop('spinner-1');
                                            $uibModalInstance.close();
                                            // $state.reload();
                                            toastr.success(res.message, 'Product');
                                        } else {
                                            usSpinnerService.stop('spinner-1');
                                            toastr.error(res.message, 'Product');
                                        }
                                    });
                                });
                            }
                            // else {
                            params.serviceUrl = 'merchant/products/edit';
                            var imagesFetch = edit.item.image;
                            // if (imagesFetch.length === 1) {
                            imagesFetch.splice(1, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });

                            params.image = imageArray;

                            return productService.editProduct(params).then(function (res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $uibModalInstance.close();
                                    // $state.reload();
                                    toastr.success(res.message, 'Product');
                                } else {
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Product');
                                }
                            });
                            // }
                        });
                    } else if (edit.currentFile2 != undefined) {
                        fileFormData = new FormData();
                        fileFormData.append('image', edit.currentFile2);
                        return uploadImage(fileFormData, imageArray).then(function () {
                            if (edit.currentFile3 != undefined) {
                                fileFormData = new FormData();
                                fileFormData.append('image', edit.currentFile3);

                                return uploadImage(fileFormData, imageArray).then(function () {
                                    // params.image = imageArray;
                                    params.serviceUrl = 'merchant/products/edit';
                                    var imagesFetch = edit.item.image;
                                    if (imagesFetch.length === 3) {
                                        imagesFetch.splice(2, 2);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    } else if (imagesFetch.length === 4) {
                                        imagesFetch.splice(2, 2);
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    } else {
                                        imagesFetch.forEach(function (element) {
                                            imageArray.push(element);
                                        });
                                    }

                                    params.image = imageArray;

                                    return productService.editProduct(params).then(function (res) {
                                        if (res.success == '1') {
                                            usSpinnerService.stop('spinner-1');
                                            $uibModalInstance.close();
                                            // $state.reload();
                                            toastr.success(res.message, 'Product');
                                        } else {
                                            usSpinnerService.stop('spinner-1');
                                            toastr.error(res.message, 'Product');
                                        }
                                    });
                                });
                            }
                            params.serviceUrl = 'merchant/products/edit';
                            var imagesFetch = edit.item.image;
                            // if (imagesFetch.length === 1) {
                            imagesFetch.splice(2, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });

                            params.image = imageArray;

                            return productService.editProduct(params).then(function (res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $uibModalInstance.close();
                                    // $state.reload();
                                    toastr.success(res.message, 'Product');
                                } else {
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Product');
                                }
                            });
                        });
                    } else if (edit.currentFile3 != undefined) {
                        fileFormData = new FormData();
                        fileFormData.append('image', edit.currentFile3);

                        return uploadImage(fileFormData, imageArray).then(function () {
                            // params.image = imageArray;
                            params.serviceUrl = 'merchant/products/edit';
                            var imagesFetch = edit.item.image;

                            // if (imagesFetch.length === 1) {
                            imagesFetch.splice(3, 1);
                            imagesFetch.forEach(function (element) {
                                imageArray.push(element);
                            });

                            params.image = imageArray;

                            return productService.editProduct(params).then(function (res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $uibModalInstance.close();
                                    // $state.reload();
                                    toastr.success(res.message, 'Product');
                                } else {
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Product');
                                }
                            });
                        });
                    }

                    params.serviceUrl = 'merchant/products/edit';
                    var imagesFetch = edit.item.image;
                    // if (imagesFetch.length === 1) {
                    // imagesFetch.splice(0, 1);
                    imagesFetch.forEach(function (element) {
                        imageArray.push(element);
                    });
                    // }
                    // else if (imagesFetch.length === 2) {
                    //     imagesFetch.splice(0, 2);
                    //     imagesFetch.forEach(function (element) {
                    //         imageArray.push(element);
                    //     });
                    // } else if (imagesFetch.length === 3) {
                    //     imagesFetch.splice(0, 3);
                    //     imagesFetch.forEach(function (element) {
                    //         imageArray.push(element);
                    //     });
                    // } else if (imagesFetch.length === 4) {
                    //     imagesFetch.splice(0, 4);
                    //     imagesFetch.forEach(function (element) {
                    //         imageArray.push(element);
                    //     });
                    // }

                    params.image = imageArray;

                    return productService.editProduct(params).then(function (res) {
                        if (res.success == '1') {
                            usSpinnerService.stop('spinner-1');
                            $uibModalInstance.close();
                            // $state.reload();
                            toastr.success(res.message, 'Product');
                        } else {
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Product');
                        }
                    });
                }


            } else {
                if (edit.currentFile != undefined) {

                    fileFormData = new FormData();
                    fileFormData.append('image', edit.currentFile);
                    return uploadImage(fileFormData, imageArray).then(function () {
                        if (edit.currentFile1 != undefined) {
                            fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile1);
                            return uploadImage(fileFormData, imageArray).then(function () {
                                if (edit.currentFile2 != undefined) {
                                    fileFormData = new FormData();
                                    fileFormData.append('image', edit.currentFile2);
                                    return uploadImage(fileFormData, imageArray).then(function () {
                                        if (edit.currentFile3 != undefined) {
                                            fileFormData = new FormData();
                                            fileFormData.append('image', edit.currentFile3);

                                            return uploadImage(fileFormData, imageArray).then(function () {
                                                params.image = imageArray;
                                                params.serviceUrl = 'merchant/products/add';

                                                return productService.editProduct(params).then(function (res) {
                                                    if (res.success == '1') {
                                                        usSpinnerService.stop('spinner-1');
                                                        $uibModalInstance.close();
                                                        $state.reload();
                                                        toastr.success(res.message, 'Product');
                                                    } else {
                                                        usSpinnerService.stop('spinner-1');
                                                        toastr.error(res.message, 'Product');
                                                    }
                                                });
                                            });
                                        }
                                        params.image = imageArray;
                                        params.serviceUrl = 'merchant/products/add';

                                        return productService.editProduct(params).then(function (res) {
                                            if (res.success == '1') {
                                                usSpinnerService.stop('spinner-1');
                                                $uibModalInstance.close();
                                                $state.reload();
                                                toastr.success(res.message, 'Product');
                                            } else {
                                                usSpinnerService.stop('spinner-1');
                                                toastr.error(res.message, 'Product');
                                            }
                                        });
                                    });
                                }
                                params.image = imageArray;
                                params.serviceUrl = 'merchant/products/add';

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                            });
                        } else if (edit.currentFile2 != undefined) {
                            fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile2);
                            return uploadImage(fileFormData, imageArray).then(function () {
                                if (edit.currentFile3 != undefined) {
                                    fileFormData = new FormData();
                                    fileFormData.append('image', edit.currentFile3);


                                    return uploadImage(fileFormData, imageArray).then(function () {
                                        params.image = imageArray;
                                        params.serviceUrl = 'merchant/products/add';

                                        return productService.editProduct(params).then(function (res) {
                                            if (res.success == '1') {
                                                usSpinnerService.stop('spinner-1');
                                                $uibModalInstance.close();
                                                $state.reload();
                                                toastr.success(res.message, 'Product');
                                            } else {
                                                usSpinnerService.stop('spinner-1');
                                                toastr.error(res.message, 'Product');
                                            }
                                        });
                                    });
                                }
                                params.image = imageArray;
                                params.serviceUrl = 'merchant/products/add';

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                            });
                        } else if (edit.currentFile3 != undefined) {
                            fileFormData = new FormData();
                            fileFormData.append('image', edit.currentFile3);

                            return uploadImage(fileFormData, imageArray).then(function () {
                                params.image = imageArray;
                                params.serviceUrl = 'merchant/products/add';

                                return productService.editProduct(params).then(function (res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $uibModalInstance.close();
                                        $state.reload();
                                        toastr.success(res.message, 'Product');
                                    } else {
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Product');
                                    }
                                });
                            });
                        } else {
                            params.image = imageArray;
                            params.serviceUrl = 'merchant/products/add';
                            return productService.editProduct(params).then(function (res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $uibModalInstance.close();
                                    $state.reload();
                                    toastr.success(res.message, 'Product');
                                } else {
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Product');
                                }
                            });
                        }
                    });
                } else {
                    usSpinnerService.stop('spinner-1');

                    if (edit.item.image && edit.item.image.length > 0) {
                        params.image = edit.item.image;
                        params.serviceUrl = 'merchant/products/add';
                        return productService.editProduct(params).then(function (res) {
                            if (res.success == '1') {
                                usSpinnerService.stop('spinner-1');
                                $uibModalInstance.close();
                                $state.reload();
                                toastr.success(res.message, 'Product');
                            } else {
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Product');
                            }
                        });
                    }

                    toastr.error('Product Image is required', 'Upload');
                }

            }
        };

        function uploadImage(fileFormData, imageArray) {
            return productService.uploadProductImage({
                file: fileFormData
            }).then(function (res) {
                if (res.success == '1') {
                    imageArray.push(res.data.url);
                    return true;
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Upload');
                }
            });
        }

        edit.deleteProduct = function (productId) {
            if (confirm('Are you sure? you want to delete product')) {
                productService.deleteProductById(productId).then(function (res) {
                    if (res.success == '1') {
                        usSpinnerService.stop('spinner-1');
                        $uibModalInstance.close();
                        toastr.success(res.message, 'Product');
                        $state.reload();
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Product');
                    }
                });
            }
        };
    });


    angular.module('merchantProduct').controller('CatalogImgController', function ($uibModal, $scope, localStorageService, $uibModalInstance, $state, usSpinnerService, productService, key, toastr) {
        var catalogs = this;
        catalogs.items = angular.copy(key);

        catalogs.searchText = '';
        catalogs.selectedSort = 1;
        catalogs.sortValues = [{
                id: 1,
                value: 'Product Name'
            },
            {
                id: 2,
                value: 'Price (ASC)'
            },
            {
                id: 3,
                value: 'Price (DESC)'
            }
        ];

        catalogs.addCatalogImgs = function (item, event) {
            // here 4 imgs will be saved and displayed in old popup
            // submit if images length is > 1
            catalogs.items.item.image = item.url;
            catalogs.items.item.description = item.description;
            catalogs.items.item.unit = item.unit;
            catalogs.items.item.popUnit = item.unit.toLowerCase();
            catalogs.items.item.price = item.price;
            catalogs.items.item.quantity = item.quantity;
            catalogs.items.item.quantityInUnit = item.quantityInUnit;
            catalogs.items.item.stockAvailable = item.stockAvailability;
            catalogs.items.item.name = item.productName;

            console.log('item', item);

            console.log(catalogs.items.item);

            $uibModalInstance.close();

            $uibModal.open({
                controller: 'EditProductController',
                controllerAs: 'edit',
                windowClass: 'app-modal-window',
                templateUrl: '../app/pages/product/productDetails.html',
                resolve: {
                    key: function () {
                        return catalogs.items.item;
                    }
                }
            });
        };

        catalogs.searchCatalogueProducts = function () {
            usSpinnerService.spin('spinner-1');
            catalogs.items.item.imgs = [];
            // API call for getting catalog imgs
            productService.getCatalogImages({
                searchText: catalogs.searchText,
                sortBy: catalogs.selectedSort
            }).then(function (res) {
                usSpinnerService.stop('spinner-1');
                console.log(res);
                if (res.success == '1') {
                    catalogs.items.item.imgs = res.data.catalougeImages;
                    checkProductImages();
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'CatalogImgs');
                }
            });
        };

        catalogs.sortByProducts = function () {
            usSpinnerService.spin('spinner-1');
            catalogs.items.item.imgs = [];
            productService.getCatalogImages({
                searchText: catalogs.searchText,
                sortBy: catalogs.selectedSort
            }).then(function (res) {
                usSpinnerService.stop('spinner-1');
                if (res.success == '1') {
                    catalogs.items.item.imgs = res.data.catalougeImages;
                    checkProductImages();
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'CatalogImgs');
                }
            });
        };

        function checkProductImages() {
            catalogs.items.item.imgs.forEach(function (product) {
                if (Array.isArray(product.url)) {
                    product.firstImage = product.url[0];
                    product.imagesLength = product.url.length;
                } else {
                    product.firstImage = product.url;
                    product.imagesLength = 1;
                    product.url = [product.url];
                }
            });
        }
        checkProductImages();
    });

    // start here

    angular.module('merchantProduct').controller('bulkUploadController', function ($scope, $http, localStorageService, $uibModalInstance, $state, usSpinnerService, productService, key, toastr) {
        var bulk = this;
        bulk.item = angular.copy(key);


        $scope.csv = {
            content: null,
            header: true,
            separator: ',',
            result: null
        };

        $scope.displaytext = '';
        $scope.totalProcessed = 0;

        $scope.toPrettyJSON = function (objStr) {
            $scope.displaytext = '';
            $scope.jsons = JSON.parse(objStr);

            $scope.productscount = $scope.jsons.length;

        };

        $scope.startimport = function () {
            if (bulk.item.category === undefined || bulk.item.category === '') {
                return;
            }
            /*   $http({
             method : "POST",
             url : "http://api.raft.com.pk/api/v1/csvReader/readCsv",
             data:  $.param({
             path: JSON.stringify($scope.jsons)
             }),
             headers: {'Content-Type': 'application/x-www-form-urlencoded'}
             }).then(function mySuccess(response) {
             $scope.myWelcome = response.data;
             }, function myError(response) {
             $scope.myWelcome = response.statusText;
             });
             */
            var params = {
                path: JSON.stringify($scope.jsons),
                categoryId: bulk.item.category
            };

            return productService.bulkUpload(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    $uibModalInstance.close();
                    $state.reload();
                    toastr.success(res.message, 'Product');
                } else {
                    usSpinnerService.stop('spinner-1');
                    $scope.myWelcome = res.statusText || '';
                    toastr.error(res.message, 'Product');
                }
            });
        };

    });


    angular.module('merchantProduct').directive('ngCsvImport', function () {
        return {
            restrict: 'E',
            transclude: true,
            replace: true,
            scope: {
                content: '=',
                header: '=',
                headerVisible: '=',
                separator: '=',
                result: '=',
                displaytext: '=',
                totalProcessed: '='
            },
            template: '<div>' +

                '<div><label>Upload bulk CSV</label><input style="margin-left : 0px; margin-bottom : 20px" type="file" accept=".csv"/></div></div>',
            link: function (scope, element) {
                element.on('keyup', function (e) {
                    if (scope.content != null) {
                        var content = {
                            csv: scope.content,
                            header: scope.header,
                            separator: e.target.value
                        };
                        scope.result = csvToJSON(content);
                        scope.$apply();
                    }
                });

                element.on('change', function (onChangeEvent) {
                    scope.result = '';
                    scope.$apply();
                    if (onChangeEvent.target.files.length) {

                        if (onChangeEvent.target.files[0].name.indexOf('.csv') === -1) {
                            scope.totalProcessed = 0;
                            scope.displaytext = '<p style="color: red;">Invalid file format.</p>';
                            scope.result = '';
                            scope.$apply();
                        } else if (onChangeEvent.target.files[0].size > 1000000) {
                            scope.totalProcessed = 0;
                            scope.displaytext = '<p style="color: red;">File size should be less then 10mb.</p>';
                            scope.result = '';
                            scope.$apply();
                        } else {
                            scope.totalProcessed = 0;
                            scope.displaytext = '';
                            var reader = new FileReader();
                            reader.onload = function (onLoadEvent) {
                                scope.$apply(function () {
                                    var content = {
                                        csv: onLoadEvent.target.result,
                                        header: scope.header,
                                        separator: scope.separator
                                    };

                                    scope.content = content.csv;
                                    scope.result = csvToJSON(content);
                                    // scope.$apply();
                                });
                            };
                            if ((onChangeEvent.target.type === 'file') && (onChangeEvent.target.files != null || onChangeEvent.srcElement.files != null)) {
                                reader.readAsText((onChangeEvent.srcElement || onChangeEvent.target).files[0]);
                            } else {
                                if (scope.content != null) {
                                    var content = {
                                        csv: scope.content,
                                        header: !scope.header,
                                        separator: scope.separator
                                    };
                                    scope.result = csvToJSON(content);
                                    //  scope.$apply();
                                }
                            }
                        }
                    }


                });

                var csvToJSON = function (content) {
                    var lines = content.csv.split('\n');
                    var result = [];
                    var start = 0;
                    var columnCount = lines[0].split(content.separator).length;

                    var headers = [];
                    if (content.header) {
                        headers = lines[0].split(content.separator);
                        start = 1;
                    }

                    for (var i = start; i < lines.length; i++) {
                        var obj = {};
                        var currentline = lines[i].split(content.separator);
                        if (currentline.length === columnCount) {
                            if (content.header) {
                                for (var j = 0; j < headers.length; j++) {
                                    obj[headers[j]] = currentline[j];
                                }
                            } else {
                                for (var k = 0; k < currentline.length; k++) {
                                    obj[k] = currentline[k];
                                }
                            }
                            result.push(obj);
                        }
                    }
                    return JSON.stringify(result);
                };
            }
        };
    });

    // end here

})();