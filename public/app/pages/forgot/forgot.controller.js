
(function() {
  angular.module('merchantForgot').controller("forgotCtrl", forgotCtrl);

  forgotCtrl.$inject = ['$scope', '$state', 'forgotService', 'usSpinnerService', 'toastr'];

  function forgotCtrl($scope, $state, forgotService, usSpinnerService, toastr) {
    var forgot = this;
      forgot.forgotUser = {};
      forgot.sendEmail = function (data) {
        usSpinnerService.spin('spinner-1');
        if(data) {
          return forgotService.forgotPassword(data).then(function (res) {
                if (res.success == "1") {
                  usSpinnerService.stop('spinner-1');
                  toastr.success(res.message, 'Forgot Password');
                  $state.reload();
                } else {
                    if (res.response == 401) {
                        $state.go('login');
                    }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Forgot Password');
                }
            });
        }
      };
      forgot.loginClass = angular.element( document.querySelector( '.al-main' ) );
      forgot.hamBerger = angular.element( document.querySelector( 'body' ) );
      forgot.sideBar = angular.element( document.querySelector( '.al-sidebar' ) );
      forgot.loginClass.addClass('login-class');
      forgot.hamBerger.addClass('ham-menu');
      forgot.sideBar.addClass('login-side-bar');
      $scope.$on('$destroy', function() {
          forgot.loginClass.removeClass('login-class');
          forgot.hamBerger.removeClass('ham-menu');
          forgot.sideBar.removeClass('login-side-bar');
      });
  }
})();
