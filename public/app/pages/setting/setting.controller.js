/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
    angular.module('merchantSetting').controller('merchantSettingController', merchantSettingController);

    merchantSettingController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'settingServices', 'usSpinnerService', '$timeout'];

    function merchantSettingController($scope, toastr, $state, localStorageService, settingServices, usSpinnerService, $timeout) {
        var ctg = this;
        // var ctg1 = this;
        ctg.cities = [];
        ctg.timezone = Intl.DateTimeFormat().resolvedOptions().timezone;
        ctg.currentUser = localStorageService.get('user');
        ctg.ampm = ['am', 'pm'];
        ctg.openTimeInvalid = false;
        ctg.closeTimeInvalid = false;
        ctg.isPasswordError = false;
        ctg.gmarkers = [];
        ctg.mapStyles = [{ 'featureType': 'water', 'elementType': 'geometry.fill', 'stylers': [{ 'color': '#d3d3d3' }] }, { 'featureType': 'transit', 'stylers': [{ 'color': '#808080' }, { 'visibility': 'off' }] }, { 'featureType': 'road.highway', 'elementType': 'geometry.stroke', 'stylers': [{ 'visibility': 'on' }, { 'color': '#b3b3b3' }] }, { 'featureType': 'road.highway', 'elementType': 'geometry.fill', 'stylers': [{ 'color': '#ffffff' }] }, { 'featureType': 'road.local', 'elementType': 'geometry.fill', 'stylers': [{ 'visibility': 'on' }, { 'color': '#ffffff' }, { 'weight': 1.8 }] }, { 'featureType': 'road.local', 'elementType': 'geometry.stroke', 'stylers': [{ 'color': '#d7d7d7' }] }, { 'featureType': 'poi', 'elementType': 'geometry.fill', 'stylers': [{ 'visibility': 'on' }, { 'color': '#ebebeb' }] }, { 'featureType': 'administrative', 'elementType': 'geometry', 'stylers': [{ 'color': '#a7a7a7' }] }, { 'featureType': 'road.arterial', 'elementType': 'geometry.fill', 'stylers': [{ 'color': '#ffffff' }] }, { 'featureType': 'road.arterial', 'elementType': 'geometry.fill', 'stylers': [{ 'color': '#ffffff' }] }, { 'featureType': 'landscape', 'elementType': 'geometry.fill', 'stylers': [{ 'visibility': 'on' }, { 'color': '#efefef' }] }, { 'featureType': 'road', 'elementType': 'labels.text.fill', 'stylers': [{ 'color': '#696969' }] }, { 'featureType': 'administrative', 'elementType': 'labels.text.fill', 'stylers': [{ 'visibility': 'on' }, { 'color': '#737373' }] }, { 'featureType': 'poi', 'elementType': 'labels.icon', 'stylers': [{ 'visibility': 'off' }] }, { 'featureType': 'poi', 'elementType': 'labels', 'stylers': [{ 'visibility': 'off' }] }, { 'featureType': 'road.arterial', 'elementType': 'geometry.stroke', 'stylers': [{ 'color': '#d6d6d6' }] }, { 'featureType': 'road', 'elementType': 'labels.icon', 'stylers': [{ 'visibility': 'off' }] }, {}, { 'featureType': 'poi', 'elementType': 'geometry.fill', 'stylers': [{ 'color': '#dadada' }] }];
        usSpinnerService.spin('spinner-1');
        ctg.restTiming = {
            customDaysFlag: false,
            openingTime: {
                openingTime: '12: 00 am',
                closingTime: '12: 00 am'

            },
            daysTiming: [{
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Monday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Tuesday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Wednesday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Thursday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Friday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Saturday',
                    enabled: true
                },
                {
                    timings: {
                        openingTime: '12: 00 am',
                        closingTime: '12: 00 am'
                    },
                    day: 'Sunday',
                    enabled: false
                }
            ]
        };

        ctg.documents = {
            identityDocumentBack: '',
            identityDocumentFront: ''
        };
        ctg.certificates = {
            firstImage: '',
            secoundImage: ''
        };
        settingServices.getSignUpData().then(function(res) {
            if (res.success == '1') {
                // signup.businessType = res.data.merchantTypes;
                ctg.cities = res.data.cities;
            } else {
                toastr.error(res.message, 'Signup Data');
            }
        });
        settingServices.getMerchantDetails().then(function(res) {
            if (res.success == '1') {
                usSpinnerService.stop('spinner-1');
                ctg.item = res.data.profile;

                ctg.bank = {
                    accountNumber: ctg.item.bankInfo.accountNumber,
                    routingNumber: ctg.item.bankInfo.routingNumber,
                    crnNumber: ctg.item.bankInfo.crnNumber
                };

                ctg.documents = ctg.item.documents;
                ctg.bankAdditional = ctg.item.bankAdditionalInfo;
                ctg.certificates = {
                    firstImage: ctg.item.certificates.firstImage,
                    secoundImage: ctg.item.certificates.secoundImage
                };

                $scope.ratings = [{
                    current: parseInt(ctg.item.rating),
                    max: 5
                }];

                $timeout(function() {
                    if (ctg.item.address != '' || ctg.item.lat != '' || ctg.item.long != '' ||
                        ctg.item.address !== undefined || ctg.item.lat !== undefined || ctg.item.long !== undefined) {
                        ctg.map = new google.maps.Map(document.getElementById('map'), {
                            center: {
                                lat: ctg.item.lat,
                                lng: ctg.item.long
                            },
                            zoom: 8,
                            styles: ctg.mapStyles
                        });
                    }

                    ctg.marker = new google.maps.Marker({
                        map: ctg.map,
                        anchorPoint: new google.maps.Point(0, -29)
                    });
                    var latlng = new google.maps.LatLng(ctg.item.lat, ctg.item.long);
                    var geocoder = new google.maps.Geocoder();
                    ctg.marker.setPosition(latlng);
                    ctg.marker.setVisible(true);
                    ctg.gmarkers.push(ctg.marker);

                    google.maps.event.addListener(ctg.map, 'click', function(event) {
                        // usSpinnerService.spin('spinner-1');
                        ctg.marker = new google.maps.Marker({
                            position: event.latLng,
                            map: ctg.map
                        });
                        removeMarkers();
                        ctg.gmarkers.push(ctg.marker);
                        geocoder.geocode({
                            'latLng': event.latLng
                        }, function(results, status) {
                            if (status == google.maps.GeocoderStatus.OK) {
                                if (results[0]) {
                                    $timeout(function() {
                                        ctg.item.address = results[0].formatted_address;
                                        ctg.item.lat = event.latLng.lat();
                                        ctg.item.long = event.latLng.lng();
                                        // usSpinnerService.stop('spinner-1');
                                    }, 500);
                                }
                            }
                        });
                    });

                    function removeMarkers() {
                        for (var i = 0; i < ctg.gmarkers.length; i++) {
                            ctg.gmarkers[i].setMap(null);
                        }
                    }

                }, 1000);
            } else {
                if (res.response == 401) {
                    $state.go('login');
                }
                usSpinnerService.stop('spinner-1');
                toastr.error(res.message, 'Settings');
            }
        });

        settingServices.getMerchantTimings().then(function(res) {
            if (res.success == '1') {
                if (res.data.timings.daysTiming.length > 0) {
                    angular.forEach(res.data.timings.daysTiming, function(element) {
                        // element.timings.closingTime = (moment.unix(element.timings.closingTime));
                        // element.timings.openingTime = (moment.unix(element.timings.openingTime));
                        element.timings.closingTime = moment.unix(moment({ hour: element.timings.closingHour, minute: element.timings.closingMin }).unix());
                        element.timings.openingTime = moment.unix(moment({ hour: element.timings.openingHour, minute: element.timings.openingMin }).unix());
                    });
                    ctg.restTiming.daysTiming = res.data.timings.daysTiming;
                }
                // res.data.timings.closingTime = (moment.unix(res.data.timings.openingTime.closingTime));
                // res.data.timings.openingTime = (moment.unix(res.data.timings.openingTime.openingTime));
                res.data.timings.closingTime = moment.unix(moment({ hour: res.data.timings.openingTime.closingHour, minute: res.data.timings.openingTime.closingMin }).unix());
                res.data.timings.openingTime = moment.unix(moment({ hour: res.data.timings.openingTime.openingHour, minute: res.data.timings.openingTime.openingMin }).unix());
                ctg.restTiming.customDaysFlag = res.data.timings.customDaysFlag;
                ctg.restTiming.openingTime.openingTime = res.data.timings.openingTime;
                ctg.restTiming.openingTime.closingTime = res.data.timings.closingTime;
            } else {
                if (res.response == 401) {
                    $state.go('login');
                }
                usSpinnerService.stop('spinner-1');
                toastr.error(res.message, 'Settings');
            }
        });

        ctg.restaurantTiming = function(data) {
            ctg.timingData = angular.copy(data);

            ctg.timingData.openingTime.openingHour = parseInt(moment.unix(moment(ctg.timingData.openingTime.openingTime).unix()).format('H'));
            ctg.timingData.openingTime.openingMin = parseInt(moment.unix(moment(ctg.timingData.openingTime.openingTime).unix()).format('m'));
            ctg.timingData.openingTime.closingHour = parseInt(moment.unix(moment(ctg.timingData.openingTime.closingTime).unix()).format('H'));
            ctg.timingData.openingTime.closingMin = parseInt(moment.unix(moment(ctg.timingData.openingTime.closingTime).unix()).format('m'));
            ctg.timingData.openingTime.closingMin = parseInt(moment.unix(moment(ctg.timingData.openingTime.closingTime).unix()).format('m'));
            ctg.timingData.openingTime.openingTime = moment(ctg.timingData.openingTime.openingTime).unix();
            ctg.timingData.openingTime.closingTime = moment(ctg.timingData.openingTime.closingTime).unix();

            angular.forEach(ctg.timingData.daysTiming, function(days) {
                days.timings.openingHour = parseInt(moment.unix(moment(days.timings.openingTime).unix()).format('H'));
                days.timings.openingMin = parseInt(moment.unix(moment(days.timings.openingTime).unix()).format('m'));
                days.timings.closingHour = parseInt(moment.unix(moment(days.timings.closingTime).unix()).format('H'));
                days.timings.closingMin = parseInt(moment.unix(moment(days.timings.closingTime).unix()).format('m'));
                days.timings.openingTime = moment(days.timings.openingTime).unix();
                days.timings.closingTime = moment(days.timings.closingTime).unix();
            });

            settingServices.updateRestaurantTime(ctg.timingData).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    $state.reload();
                    toastr.success(res.message, 'Settings');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Settings');
                }
            });
        };

        $scope.getNumber = function(num) {
            return new Array(parseInt(num));
        };

        ctg.webImageUpdate = false;
        ctg.mobileImageUpdate = false;

        $scope.showSettingImagePreview = function(element, imageType) {
            if (imageType === 1) {
                ctg.currentFile = element.files[0];
                ctg.validateImage = element.files[0];
                ctg.bannerImageUpdate = true;
            } else if (imageType === 2) {
                ctg.currentFileLogo = element.files[0];
                ctg.validateImage = element.files[0];
                ctg.logoImageUpdate = true;
            }
            if (ctg.validateImage.type == 'image/png' || ctg.validateImage.type == 'image/jpg' || ctg.validateImage.type == 'image/jpeg' || ctg.validateImage.type == 'application/pdf') {
                if (ctg.validateImage.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        if (imageType === 1) {
                            ctg.image_source = event.target.result;
                        } else if (imageType === 2) {
                            ctg.logo_image_source = event.target.result;
                        }
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload');
                }
            } else {
                toastr.error('Only file type image is allowed.', 'Upload');
            }

        };

        ctg.businessInfo = function(data) {
            var phoneNumber = data.phoneNumber.split('+92');
            if (phoneNumber.length === 1) {
                toastr.error('Please provide phone number in +92 format', 'Settings');
                return;
            }
            // var regex = /^((\+44(\s\(0\)\s|\s0\s|\s)?)|0)7\d{3}(\s)?\d{6}$/;
            var regex = /^\d+$/;
            if (!(regex.test(phoneNumber[1]))) {
                toastr.error('Please provide a valid phone number', 'Settings');
                return;
            }
            usSpinnerService.spin('spinner-1');
            var fileFormData = new FormData();
            if (ctg.item) {

                if (ctg.currentFile != undefined && ctg.currentFileLogo != undefined) {
                    fileFormData.append('image', ctg.currentFile);
                    var params = {
                        file: fileFormData,
                    };
                    var fileFormDataLogo = new FormData();
                    fileFormDataLogo.append('image', ctg.currentFileLogo);
                    var paramsLogo = {
                        file: fileFormDataLogo,
                    };
                    return settingServices.uploadSettingImage(params).then(function(res) {
                        if (res.success == '1') {
                            data.image = res.data.url;
                            return settingServices.uploadSettingImage(paramsLogo).then(function(res) {
                                if (res.success == '1') {
                                    data.logoImage = res.data.url;
                                    return settingServices.updateSettings(data).then(function(res) {
                                        if (res.success == '1') {
                                            usSpinnerService.stop('spinner-1');
                                            $state.reload();
                                            toastr.success(res.message, 'Settings');
                                        } else {
                                            if (res.response == 401) {
                                                $state.go('login');
                                            }
                                            usSpinnerService.stop('spinner-1');
                                            toastr.error(res.message, 'Settings');
                                        }
                                    });
                                } else {
                                    if (res.response == 401) {
                                        $state.go('login');
                                    }
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Settings');
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Settings');
                        }
                    });
                } else if (ctg.bannerImageUpdate) {
                    fileFormData.append('image', ctg.currentFile);
                    return settingServices.uploadSettingImage({ file: fileFormData, }).then(function(res) {
                        if (res.success == '1') {
                            data.image = res.data.url;
                            data.logoImage = ctg.item.logoImage;
                            return settingServices.updateSettings(data).then(function(res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $state.reload();
                                    toastr.success(res.message, 'Settings');
                                } else {
                                    if (res.response == 401) {
                                        $state.go('login');
                                    }
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Settings');
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Settings');
                        }
                    });
                } else if (ctg.logoImageUpdate) {
                    fileFormData.append('image', ctg.currentFileLogo);
                    return settingServices.uploadSettingImage({ file: fileFormData, }).then(function(res) {
                        if (res.success == '1') {
                            data.logoImage = res.data.url;
                            data.image = ctg.item.image;
                            return settingServices.updateSettings(data).then(function(res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $state.reload();
                                    toastr.success(res.message, 'Settings');
                                } else {
                                    if (res.response == 401) {
                                        $state.go('login');
                                    }
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Settings');
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Settings');
                        }
                    });
                } else {
                    return settingServices.updateSettings(data).then(function(res) {
                        if (res.success == '1') {
                            usSpinnerService.stop('spinner-1');
                            $state.reload();
                            toastr.success(res.message, 'Settings');
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Settings');
                        }
                    });
                }
            } else {
                if (ctg.currentFile != undefined) {
                    fileFormData.append('image', ctg.currentFile);
                    return settingServices.uploadSettingImage({ file: fileFormData }).then(function(res) {
                        if (res.success == '1') {
                            data.image = res.data.url;
                            return settingServices.updateSettings(data).then(function(res) {
                                if (res.success == '1') {
                                    usSpinnerService.stop('spinner-1');
                                    $state.reload();
                                    toastr.success(res.message, 'Settings');
                                } else {
                                    if (res.response == 401) {
                                        $state.go('login');
                                    }
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Settings');
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Settings');
                        }
                    });
                } else {
                    toastr.error('Error occurred while uploading file.', 'Upload');
                }
            }

        };

        ctg.changePassword = function(data) {
            if (data.newPassword != data.confirmPassword) {
                ctg.isPasswordError = true;
                ctg.misMatchText = 'password does not match!';
            } else if (data.newPassword.length < 8) {
                ctg.isPasswordError = true;
                ctg.misMatchText = 'This field is too short. It should have 8 characters or more.';
            } else {
                ctg.isPasswordError = false;
            }
            if (ctg.isPasswordError == false) {
                return settingServices.changePassword(data).then(function(res) {
                    if (res.success == '1') {
                        usSpinnerService.stop('spinner-1');
                        $state.reload();
                        toastr.success(res.message, 'Settings');
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Settings');
                    }
                });
            }
        };

        ctg.bankInfo = function(data) {
            if (ctg.documents.identityDocumentBack === '') {
                toastr.success('Upload Verification Documents First then add bank info', 'Settings');
                return;
            }

            if (ctg.currentUser) {
                data.merchantId = ctg.currentUser.id;
            }
            usSpinnerService.spin('spinner-1');
            return settingServices.addMerchantBankInfo(data).then(function(res) {
                if (res.success == '1') {
                    usSpinnerService.stop('spinner-1');
                    $state.reload();
                    toastr.success(res.message, 'Settings');
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Settings');
                }
            });
        };

        ctg.bankAdditionalInfo = function(data) {
            if (ctg.bank.accountNumber === '') {
                toastr.success('Add Your Bank First', 'Settings');
                return;
            }
            usSpinnerService.spin('spinner-1');
            var fileFormData = new FormData();
            if (ctg.currentFileFront1 != undefined && ctg.currentFileBack1 != undefined) {
                fileFormData.append('image', ctg.currentFileFront1);
                var paramsFront = { file: fileFormData };
                var fileFormDataLogo = new FormData();
                fileFormDataLogo.append('image', ctg.currentFileBack1);
                var paramsBack = { file: fileFormDataLogo };
                return settingServices.uploadVerificationImage(paramsFront).then(function(res) {
                    if (res.success == '1') {
                        data.docFront = res.data.url;
                        return settingServices.uploadVerificationImage(paramsBack).then(function(res) {
                            if (res.success == '1') {
                                data.docBack = res.data.url;

                                console.log('Datat=====', data);
                                return settingServices.addMerchantAdditionalBankInfo(data).then(function(res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $state.reload();
                                        toastr.success(res.message, 'Settings');
                                    } else {
                                        if (res.response == 401) {
                                            $state.go('login');
                                        }
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Settings');
                                    }
                                });
                            } else {
                                if (res.response == 401) {
                                    $state.go('login');
                                }
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Settings');
                            }
                        });
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Settings');
                    }
                });
            } else {
                usSpinnerService.stop('spinner-1');
                toastr.error('Upload Both Files.', 'Settings');
            }
        };

        ctg.updateHygenceCertificates = function(data) {
            usSpinnerService.spin('spinner-1');
            var fileFormData = new FormData();
            if (ctg.currentFileFront != undefined && ctg.currentFileBack != undefined) {
                fileFormData.append('image', ctg.currentFileFront);
                var paramsFront = { file: fileFormData };
                var fileFormDataLogo = new FormData();
                fileFormDataLogo.append('image', ctg.currentFileBack);
                var paramsBack = { file: fileFormDataLogo };
                return settingServices.uploadVerificationImage(paramsFront).then(function(res) {
                    if (res.success == '1') {
                        data.firstImage = res.data.url;
                        return settingServices.uploadVerificationImage(paramsBack).then(function(res) {
                            if (res.success == '1') {
                                data.secoundImage = res.data.url;
                                return settingServices.updateHygieneDocuments(data).then(function(res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $state.reload();
                                        toastr.success(res.message, 'Settings');
                                    } else {
                                        if (res.response == 401) {
                                            $state.go('login');
                                        }
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Settings');
                                    }
                                });
                            } else {
                                if (res.response == 401) {
                                    $state.go('login');
                                }
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Settings');
                            }
                        });
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Settings');
                    }
                });
            } else {
                usSpinnerService.stop('spinner-1');
                toastr.error('Upload Both Files.', 'Settings');
            }
        };

        ctg.updateVerificationDocuments = function(data) {
            usSpinnerService.spin('spinner-1');
            var fileFormData = new FormData();
            if (ctg.currentFileFront != undefined && ctg.currentFileBack != undefined) {
                fileFormData.append('image', ctg.currentFileFront);
                var paramsFront = { file: fileFormData };
                var fileFormDataLogo = new FormData();
                fileFormDataLogo.append('image', ctg.currentFileBack);
                var paramsBack = { file: fileFormDataLogo };
                return settingServices.uploadVerificationImage(paramsFront).then(function(res) {
                    if (res.success == '1') {
                        data.identityDocumentFront = res.data.url;
                        return settingServices.uploadVerificationImage(paramsBack).then(function(res) {
                            if (res.success == '1') {
                                data.identityDocumentBack = res.data.url;
                                return settingServices.updateVerificationDocuments(data).then(function(res) {
                                    if (res.success == '1') {
                                        usSpinnerService.stop('spinner-1');
                                        $state.reload();
                                        toastr.success(res.message, 'Settings');
                                    } else {
                                        if (res.response == 401) {
                                            $state.go('login');
                                        }
                                        usSpinnerService.stop('spinner-1');
                                        toastr.error(res.message, 'Settings');
                                    }
                                });
                            } else {
                                if (res.response == 401) {
                                    $state.go('login');
                                }
                                usSpinnerService.stop('spinner-1');
                                toastr.error(res.message, 'Settings');
                            }
                        });
                    } else {
                        if (res.response == 401) {
                            $state.go('login');
                        }
                        usSpinnerService.stop('spinner-1');
                        toastr.error(res.message, 'Settings');
                    }
                });
            } else {
                usSpinnerService.stop('spinner-1');
                toastr.error('Upload Both Files.', 'Settings');
            }
        };

        $scope.showSettingVerificationImagePreview = function(element, imageType) {
            if (imageType === 1) {
                ctg.currentFileFront = element.files[0];
                ctg.validateImageVerification = element.files[0];
                ctg.documents.identityDocumentBack = '';
            } else if (imageType === 2) {
                ctg.currentFileBack = element.files[0];
                ctg.validateImageVerification = element.files[0];
                ctg.documents.identityDocumentFront = '';
            }
            if (ctg.validateImageVerification.type == 'image/png' || ctg.validateImageVerification.type == 'image/jpg' || ctg.validateImageVerification.type == 'image/jpeg' || ctg.validateImageVerification.type == 'application/pdf') {
                if (ctg.validateImageVerification.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        if (imageType === 1) {
                            ctg.identityDocumentFront = event.target.result;
                        } else if (imageType === 2) {
                            ctg.identityDocumentBack = event.target.result;
                        }
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload');
                }
            } else {
                toastr.error('Only file type image is allowed.', 'Upload');
            }

        };

        $scope.uploadHygeneDocs = function(element, imageType) {
            if (imageType === 1) {
                ctg.currentFileFront = element.files[0];
                ctg.validateImageVerification = element.files[0];
                ctg.certificates.secoundImage = '';
            } else if (imageType === 2) {
                ctg.currentFileBack = element.files[0];
                ctg.validateImageVerification = element.files[0];
                ctg.certificates.firstImage = '';
            }
            if (ctg.validateImageVerification.type == 'image/png' || ctg.validateImageVerification.type == 'image/jpg' || ctg.validateImageVerification.type == 'image/jpeg' || ctg.validateImageVerification.type == 'application/pdf') {
                if (ctg.validateImageVerification.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        if (imageType === 1) {
                            ctg.firstImage = event.target.result;
                        } else if (imageType === 2) {
                            ctg.secoundImage = event.target.result;
                        }
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload');
                }
            } else {
                toastr.error('Only file type image is allowed.', 'Upload');
            }

        };

        $scope.showDocImagePreview = function(element, imageType) {
            if (imageType === 1) {
                ctg.currentFileFront1 = element.files[0];
                ctg.validateImageVerification1 = element.files[0];
                ctg.documents.identityDocumentBack1 = '';
            } else if (imageType === 2) {
                ctg.currentFileBack1 = element.files[0];
                ctg.validateImageVerification1 = element.files[0];
                ctg.documents.identityDocumentFront1 = '';
            }
            console.log(ctg.validateImageVerification1.type, 'Verification=======');
            if (ctg.validateImageVerification1.type == 'image/png' || ctg.validateImageVerification1.type == 'image/jpg' || ctg.validateImageVerification1.type == 'image/jpeg' || ctg.validateImageVerification1.type == 'application/pdf') {
                if (ctg.validateImageVerification1.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        if (imageType === 1) {
                            ctg.identityDocumentFront1 = event.target.result;
                        } else if (imageType === 2) {
                            ctg.identityDocumentBack1 = event.target.result;
                        }
                        $scope.$apply();
                    };
                    // when the file is read it triggers the onload event above.
                    reader.readAsDataURL(element.files[0]);
                } else {
                    toastr.error('Image must be less than 2MB.', 'Upload');
                }
            } else {
                toastr.error('Only file type image is allowed.', 'Upload');
            }

        };

        // This example requires the Places library. Include the libraries=places parameter when you first load the API. For example:
        // <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places">

        ctg.initMap = initMap;

        function initMap() {
            ctg.map = new google.maps.Map(document.getElementById('map'), {
                center: { lat: -33.8688, lng: 151.2195 },
                zoom: 8,
                styles: ctg.mapStyles
            });

            var input = document.getElementById('pac-input');

            ctg.autocomplete = new google.maps.places.Autocomplete(input, {
                types: ['geocode'],
                fields: ['address_components', 'geometry', 'name', 'formatted_address']
            });

            google.maps.event.addDomListener(input, 'keydown', function(event) {
                if (event.keyCode === 13) {
                    event.preventDefault();
                }
            });

            ctg.marker = new google.maps.Marker({
                map: ctg.map,
                anchorPoint: new google.maps.Point(0, -29)
            });

            ctg.autocomplete.addListener('place_changed', function() {
                ctg.marker.setVisible(false);
                var place = ctg.autocomplete.getPlace();
                if (place.geometry) {
                    ctg.item.lat = place.geometry.location.lat();
                    ctg.item.long = place.geometry.location.lng();
                    ctg.item.address = place.formatted_address;

                    try {
                        for (var i = 0; i < place.address_components.length; i++) {
                            if (place.address_components[i].types[0] === 'locality') {
                                ctg.item.city = place.address_components[i].short_name;
                            }
                        }
                    } catch (err) {
                        console.log(err);
                    }

                    // If the place has a geometry, then present it on a map.
                    if (place.geometry.viewport) {
                        ctg.map.fitBounds(place.geometry.viewport);
                    } else {
                        ctg.map.setCenter(place.geometry.location);
                        ctg.map.setZoom(8); // Why 8? Because it looks good.
                    }
                    ctg.marker.setPosition(place.geometry.location);
                    ctg.marker.setVisible(true);
                }
            });
        }
    }

    angular.module('merchantSetting').filter('capitalize', function() {
        return function(input) {
            return (input) ? input.charAt(0).toUpperCase() + input.substr(1).toLowerCase() : '';
        };
    });

})();