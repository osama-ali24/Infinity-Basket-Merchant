(function() {
    angular.module('merchantSignup').controller('signupCtrl', signupCtrl);

    signupCtrl.$inject = ['$scope', '$state', 'signupService', 'usSpinnerService', 'toastr', 'localStorageService', '$rootScope'];

    function signupCtrl($scope, $state, signupService, usSpinnerService, toastr, localStorageService, $rootScope) {
        var signup = this;
        signup.businessType = [];
        signup.cities = [];
        signup.isPasswordError = false;

        signupService.getSignUpData().then(function(res) {
            if (res.success == '1') {
                signup.businessType = res.data.merchantTypes;
                signup.cities = res.data.cities;
            } else {
                toastr.error(res.message, 'Signup Data');
            }
        });
        signup.signupUser = {
            name: '',
            merchantTypeId: '',
            cityId: '',
            phoneNumber: '+92',
            email: '',
            password: '',
            image: '',
            myDate: ''
        };

        signup.fieldClicked = {
            name: false,
            firstName: false,
            lastName: false,
            phoneNumber: false,
            email: false,
            password: false,
            conPassword: false
        };

        $scope.showSettingImagePreview = function(element, imageType) {
            signup.currentFile = element.files[0];
            if (imageType === 1) {
                signup.currentFile = element.files[0];
                signup.validateImage = element.files[0];
            } else if (imageType === 2) {
                signup.currentFileLogo = element.files[0];
                signup.validateImage = element.files[0];
            }
            if (signup.validateImage.type == 'image/png' || signup.validateImage.type == 'image/jpg' || signup.validateImage.type == 'image/jpeg') {
                if (signup.validateImage.size <= 2000000) {
                    var reader = new FileReader();

                    reader.onload = function(event) {
                        if (imageType === 1) {
                            signup.image_source = event.target.result;
                        } else if (imageType === 2) {
                            signup.logo_image_source = event.target.result;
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

        signup.fieldClickedMethod = function(data) {

            if (parseInt(data) === 1) {
                signup.fieldClicked.name = true;
            }
            if (parseInt(data) === 2) {
                signup.fieldClicked.firstName = true;
            }
            if (parseInt(data) === 3) {
                signup.fieldClicked.lastName = true;
            }
            if (parseInt(data) === 4) {
                signup.fieldClicked.phoneNumber = true;
            }
            if (parseInt(data) === 5) {
                signup.fieldClicked.email = true;
            }
            if (parseInt(data) === 6) {
                signup.fieldClicked.password = true;
            }
            if (parseInt(data) === 7) {
                signup.fieldClicked.conPassword = true;
            }

            console.log(signup.fieldClicked)
        };

        signup.signupMerchant = function(data) {
            var phoneNumber = data.phoneNumber.split('+92');
            if (phoneNumber.length === 1) {
                toastr.error('Please provide phone number in +92 format', 'Settings');
                return;
            }
            // var regex = /^\d+$/;
            // if (!(regex.test(phoneNumber[1]))) {
            //     toastr.error('Please provide a valid phone number', 'Settings');
            //     return;
            // }

            if (!(/^((\+92)|(0092)|(92))-{0,1}\d{3}-{0,1}\d{7}$|^\d{11}$|^\d{4}-\d{7}$/.test(data.phoneNumber.trim()))) {
                toastr.error('Please provide a valid phone number', 'Settings');
                return;
            }

            if (/[&]/.test(data.email.trim())) {
                toastr.error('Please provide a valid email', 'Settings');
                return;
            }

            data.dob = moment(data.myDate).format('MM/DD/YYYY');
            signup.serviceBusy = false;
            var fileFormData = new FormData();
            fileFormData.append('image', signup.currentFile);
            var params = {
                file: fileFormData,
            };
            var fileFormDataLogo = new FormData();
            fileFormDataLogo.append('image', signup.currentFileLogo);
            var paramsLogo = {
                file: fileFormDataLogo,
            };
            if (data.password == '' || data.cpassword == '') {
                signup.isPasswordError = true;
                signup.misMatchText = 'Password fields are required!';
            } else if (data.password != data.cpassword) {
                signup.isPasswordError = true;
                signup.misMatchText = 'password does not match!';
            } else if (data.password.length < 8) {
                signup.isPasswordError = true;
                signup.misMatchText = 'This field is too short. It should have 8 characters or more.';
            } else {
                signup.isPasswordError = false;
            }
            if (signup.isPasswordError == false) {
                if (signup.currentFile != undefined && signup.currentFileLogo != undefined) {
                    usSpinnerService.spin('spinner-1');
                    signup.serviceBusy = true;
                    return signupService.uploadMerchantImage(params).then(function(res) {
                        if (res.success == '1') {
                            data.image = res.data.url;
                            return signupService.uploadMerchantImage(paramsLogo).then(function(res) {
                                data.logoImage = res.data.url;
                                if (res.success == '1') {
                                    return signupService.createMerchant(data).then(function(res) {
                                        if (res.success == '1') {
                                            localStorageService.set('user', res.data.account);
                                            $scope.user = localStorageService.get('user');
                                            usSpinnerService.stop('spinner-1');
                                            $scope.$parent.connectToServer();
                                            $state.go('merchantOrder');
                                        } else {
                                            if (res.response == 401) {
                                                $state.go('login');
                                            }
                                            signup.serviceBusy = false;
                                            usSpinnerService.stop('spinner-1');
                                            toastr.error(res.message, 'Signup Vendor');
                                        }
                                    });
                                } else {
                                    if (res.response == 401) {
                                        $state.go('login');
                                    }
                                    signup.serviceBusy = false;
                                    usSpinnerService.stop('spinner-1');
                                    toastr.error(res.message, 'Signup Vendor');
                                }
                            });
                        } else {
                            if (res.response == 401) {
                                $state.go('login');
                            }
                            signup.serviceBusy = false;
                            usSpinnerService.stop('spinner-1');
                            toastr.error(res.message, 'Signup Vendor');
                        }
                    });
                } else {
                    usSpinnerService.stop('spinner-1');
                    toastr.error('Merchant Images required.', 'Signup Vendor');
                }
            }
        };
        signup.loginClass = angular.element(document.querySelector('.al-main'));
        signup.hamBerger = angular.element(document.querySelector('body'));
        signup.sideBar = angular.element(document.querySelector('.al-sidebar'));
        signup.loginClass.addClass('login-class');
        signup.hamBerger.addClass('ham-menu');
        signup.sideBar.addClass('login-side-bar');
        $scope.$on('$destroy', function() {
            signup.loginClass.removeClass('login-class');
            signup.hamBerger.removeClass('ham-menu');
            signup.sideBar.removeClass('login-side-bar');
        });
    }
})();