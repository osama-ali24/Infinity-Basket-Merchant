
(function() {
  angular.module('merchantReset').controller("resetCtrl", resetCtrl);

  resetCtrl.$inject = ['$scope', '$state', 'resetService', 'usSpinnerService', 'toastr'];

  function resetCtrl($scope, $state, resetService, usSpinnerService, toastr) {
    var reset = this;

      if ($state.params.tokenId) {
          reset.token = $state.params.tokenId;
      }

      reset.resetUser = {};
      reset.showError = false;
      reset.showTokenError = false;
      reset.resetPassword = function (data) {
        usSpinnerService.spin('spinner-1');
        if(data) {
          if(data.newPassword != data.password) {
            usSpinnerService.stop('spinner-1');
            reset.showError = true;
            return;
          }
          if(reset.token == "" || reset.token === undefined) {
            usSpinnerService.stop('spinner-1');
            reset.showTokenError = true;
            return; 
          }
          data.token = reset.token;
          return resetService.resetPassword(data).then(function (res) {
                if (res.success == "1") {
                  usSpinnerService.stop('spinner-1');
                  toastr.success(res.message, 'Reset Password');
                  $state.go('login');
                } else {
                  if (res.response == 401) {
                    $state.go('login');
                  }
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, 'Reset Password');
                }
            });
        }
      };

      reset.loginClass = angular.element( document.querySelector( '.al-main' ) );
      reset.hamBerger = angular.element( document.querySelector( 'body' ) );
      reset.loginClass.addClass('login-class');
      reset.hamBerger.addClass('ham-menu');
      $scope.$on('$destroy', function() {
          reset.loginClass.removeClass('login-class');
          reset.hamBerger.removeClass('ham-menu');
      });
  }
})();
