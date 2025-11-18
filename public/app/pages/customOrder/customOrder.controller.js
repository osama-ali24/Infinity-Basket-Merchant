/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('customOrder').controller('customOrderController', customOrderController);

    customOrderController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'customOrderService', '$uibModal', 'usSpinnerService'];

    function customOrderController($scope, toastr, $state, localStorageService, customOrderService, $uibModal, usSpinnerService) {
        var customeOrder = this;
        customeOrder.currentUser = localStorageService.get('user');
        customeOrder.cards = [];
        customeOrder.pickUpItems = [];
        customeOrder.sizesArray = [
            'Fits in Backpack on a Bike.',
            '1-2 Seat Spaces in a Car.',
            'Back Seat of a Minivan/Pickup Truck.',
            'Back of a Full Size Van.',
            'Back of a Truck.',
        ];
        customeOrder.customOrderData = {
            pickUp: {
                lat: 0,
                long: 0,
                address: '',
                city: '',
            },
            dropOff: {
                lat: 0,
                long: 0,
                address: '',
                city: '',
            },
            productItems: [{id: 'product_0', image: '', itemName: '', currentFile: null, image_source: ''}],
            packageSize: 0,
            packageSizeId: '',
            costBreakDown: {
                distance: 'Set Pickup & Dropoff First',
                distanceValue: 0.00,
                deliveryCharges: 0.00,
                totalCharges: 0.00,
            },
            isFragile: 'No'
        };

        customeOrder.createCustomOrder = function () {
            usSpinnerService.spin('spinner-1');
            if (customeOrder.customOrderData.isFragile == 'No') {
                customeOrder.customOrderData.isFragile = false;
            } else {
                customeOrder.customOrderData.isFragile = true;
            }
            if (customeOrder.customOrderData.productItems && customeOrder.customOrderData.productItems.length) {
                for (var i = 0; i < customeOrder.customOrderData.productItems.length; i++) {
                    if (customeOrder.pickUpItems && customeOrder.pickUpItems.length)
                        customeOrder.pickUpItems[i].name = customeOrder.customOrderData.productItems[i].itemName;
                    else
                        customeOrder.pickUpItems.push(
                            {
                                image: customeOrder.customOrderData.productItems[i].imageUrl || '',
                                name: customeOrder.customOrderData.productItems[i].itemName
                            }
                        );
                }
            }

            var params = {
                pickUpItems: customeOrder.pickUpItems || [],
                pickUpAddress: customeOrder.customOrderData.pickUp.address || '',
                pickUpLat: customeOrder.customOrderData.pickUp.lat || 0,
                pickUpLong: customeOrder.customOrderData.pickUp.long || 0,
                deliveryAddress: customeOrder.customOrderData.dropOff.address || '',
                deliveryLat: customeOrder.customOrderData.dropOff.lat || 0,
                deliveryLong: customeOrder.customOrderData.dropOff.long || 0,
                packageSizeId: customeOrder.customOrderData.packageSizeId || '',
                isFragile: customeOrder.customOrderData.isFragile,
                distance: customeOrder.customOrderData.costBreakDown.distanceValue || 0,
                orderNote: customeOrder.customOrderData.specialInstructions || '',
                pickUpCity: customeOrder.customOrderData.pickUp.city || '',
                deliveryCity: customeOrder.customOrderData.dropOff.city || '',
                isVendorOrdered: true

            };
            return customOrderService.customOrderPost(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    toastr.success(res.message, 'Custom Order');
                    $state.reload();
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Card Listing');
                }
            });
        };

        customeOrder.addNewProduct = function () {
            var newItemNo = customeOrder.customOrderData.productItems.length + 1;
            customeOrder.customOrderData.productItems.push({
                'id': 'product_' + newItemNo,
                'image': '',
                itemName: '',
                currentFile: null,
                image_source: ''
            });
        };

        customeOrder.goTo = function (state) {
            $state.go(state);
        };

        function bindAddressAutoComplete(element, field, autocomplete) {

            autocomplete = new google.maps.places.Autocomplete(element, {
                placeholder: undefined,
                componentRestrictions: {country: ['uk', 'pk']},
                types: ['geocode'],
                fields: ['formatted_address', 'address_components', 'geometry', 'name']
            });

            google.maps.event.addDomListener(element, 'keydown', function (event) {
                if (event.keyCode === 13) {
                    event.preventDefault();
                }
            });
            autocomplete.addListener('place_changed', function () {
                var place = autocomplete.getPlace();
                console.log(place);
                if (place.geometry) {
                    field.lat = place.geometry.location.lat();
                    field.long = place.geometry.location.lng();
                    field.address = place.formatted_address;

                    try {
                        for (var i = 0; i < place.address_components.length; i++) {
                            if (place.address_components[i].types[0] === 'locality') {
                                field.city = place.address_components[i].short_name;
                            }
                        }
                    } catch (err) {
                        console.log(err);
                    }
                }
            });
        }

        setTimeout(function () {
            var pickUp = document.getElementById('pickUp');
            var dropOff = document.getElementById('dropOff');
            bindAddressAutoComplete(pickUp, customeOrder.customOrderData.pickUp, customeOrder.autocomplete);
            bindAddressAutoComplete(dropOff, customeOrder.customOrderData.dropOff, customeOrder.autocomplete2);
        }, 2000);

        $scope.showPromotionImagePreview = function (element, index) {
            customeOrder.customOrderData.productItems[index].currentFile = element.files[0];

            if (customeOrder.customOrderData.productItems[index].currentFile.type == 'image/png' ||
                customeOrder.customOrderData.productItems[index].currentFile.type == 'image/jpg' ||
                customeOrder.customOrderData.productItems[index].currentFile.type == 'image/jpeg') {

                if (customeOrder.customOrderData.productItems[index].currentFile.size <= 2000000) {
                    var reader = new FileReader();
                    reader.onload = function (event) {
                        console.log(event);
                        customeOrder.customOrderData.productItems[index].image_source = event.target.result;
                        console.log(customeOrder.customOrderData.productItems);
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                    usSpinnerService.spin('spinner-1');
                    var fileFormData = new FormData();
                    fileFormData.append('image', customeOrder.customOrderData.productItems[index].currentFile);
                    var params = {
                        file: fileFormData,
                    };
                    customOrderService.uploadImage(params).then(function (res) {
                        if (res.success == '1') {
                            usSpinnerService.stop('spinner-1');
                            customeOrder.customOrderData.productItems[index].imageUrl = res.data.url;
                            customeOrder.pickUpItems.push({
                                image: customeOrder.customOrderData.productItems[index].imageUrl,
                                name: customeOrder.customOrderData.productItems[index].itemName
                            });

                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Card Listing');
                        }
                    });
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload Size');
                }
            } else {
                toastr.error('Only Image file type image is allowed.', 'Upload Type');
            }
        };

        customeOrder.changePackageSize = function (size) {
            if (customeOrder.customOrderData && (customeOrder.customOrderData.pickUp.lat > 0 || customeOrder.customOrderData.pickUp.long > 0)) {
                $('.psize').removeClass('active');
                $('#size' + size).addClass('active');
                usSpinnerService.spin('spinner-1');
                customeOrder.customOrderData.packageSize = size;
                return customOrderService.getDistanceService(customeOrder.customOrderData).then(function (res) {
                    if (res.success == '1') {
                        customeOrder.customOrderData.costBreakDown.distance = res.data.routes[0].legs[0].distance.text;
                        customeOrder.customOrderData.costBreakDown.distanceValue = parseFloat((res.data.routes[0].legs[0].distance.value).toFixed(2) / 1000);
                        var params = {
                            distance: parseFloat(res.data.routes[0].legs[0].distance.value / 1000)
                        };
                        return customOrderService.fetchPackagesSizes(params).then(function (res) {
                            if (res.success == '1') {
                                usSpinnerService.stop('spinner-1');
                                if (parseInt(customeOrder.customOrderData.packageSize) === 1) {
                                    customeOrder.customOrderData.packageSizeId = res.data.packageSizes[0]._id;
                                    customeOrder.customOrderData.costBreakDown.deliveryCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[0].charges);
                                    customeOrder.customOrderData.costBreakDown.totalCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[0].charges);
                                } else if (parseInt(customeOrder.customOrderData.packageSize) === 2) {
                                    customeOrder.customOrderData.packageSizeId = res.data.packageSizes[1]._id;
                                    customeOrder.customOrderData.costBreakDown.deliveryCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[1].charges);
                                    customeOrder.customOrderData.costBreakDown.totalCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[1].charges);
                                } else if (parseInt(customeOrder.customOrderData.packageSize) === 3) {
                                    customeOrder.customOrderData.packageSizeId = res.data.packageSizes[2]._id;
                                    customeOrder.customOrderData.costBreakDown.deliveryCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[2].charges);
                                    customeOrder.customOrderData.costBreakDown.totalCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[2].charges);
                                } else if (parseInt(customeOrder.customOrderData.packageSize) === 4) {
                                    customeOrder.customOrderData.packageSizeId = res.data.packageSizes[3]._id;
                                    customeOrder.customOrderData.costBreakDown.deliveryCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[3].charges);
                                    customeOrder.customOrderData.costBreakDown.totalCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[3].charges);
                                } else if (parseInt(customeOrder.customOrderData.packageSize) === 5) {
                                    customeOrder.customOrderData.packageSizeId = res.data.packageSizes[4]._id;
                                    customeOrder.customOrderData.costBreakDown.deliveryCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[4].charges);
                                    customeOrder.customOrderData.costBreakDown.totalCharges = parseFloat(res.data.chargesPerKm) + parseFloat(res.data.packageSizes[4].charges);
                                }
                            } else {
                                if (res.response == 401) {
                                    $state.go('login');
                                }
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Card Listing');
                            }
                        });
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Card Listing');
                    }
                });
            }

        };

        customeOrder.getPaymentCards = function () {
            usSpinnerService.spin('spinner-1');
            var params = {
                offset: 0,
                limit: 25,
            };
            return customOrderService.getUserCards(params).then(function (res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    customeOrder.cards = res.data.customer.cards;
                    for (var i = 0; i < customeOrder.cards.length; i++) {
                        if (customeOrder.cards[i].isDefault) {
                            customeOrder.customOrderData.paymentCard = customeOrder.cards[i].cardId;
                        }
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

        customeOrder.getPaymentCards();
    }
})();
