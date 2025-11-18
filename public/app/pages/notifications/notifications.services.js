/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
  angular.module('merchantNotification').service('notificationServices', ['$q', 'apiService', function($q, apiService) {

    var confServices = {};
    var getNotifications = function(parameters) {
        var deferred = $q.defer();
        var text = 'merchant/orders/notifications/' + parameters.offset + '/' + parameters.limit;
        apiService.get(text, parameters).then(function(response) {

                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject('Something went wrong while processing your request. Please Contact Administrator.');
            },
            function(response) {
                deferred.reject(response);
            });
        return deferred.promise;
    };

    confServices.getNotifications = getNotifications;
    return confServices;

  }]);
})();
