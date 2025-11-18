/**
 * Created by Mushahid on 3/29/2018.
 */
(function() {
  angular.module('merchantOrder').service('orderService', ['$q', 'apiService', function($q, apiService) {

    var confServices = {};
    var getOrders = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/orders/fetch/list/" + parameters.offset + "/" + parameters.limit;
        apiService.create(text, parameters).then(function(response) {

                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject("Something went wrong while processing your request. Please Contact Administrator.");
            },
            function(response) {
                deferred.reject(response);
            });
        return deferred.promise;
    };
    var orderDetails = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/orders/"+parameters.orderId+"/details";
        apiService.get(text).then(function(response) {

                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject("Something went wrong while processing your request. Please Contact Administrator.");
            },
            function(response) {
                deferred.reject(response);
            });
        return deferred.promise;
    };
    var orderStatusChange = function(parameters) {
        var deferred = $q.defer();
        var text = "merchant/orders/"+parameters.orderId+"/"+parameters.status+"?reason="+parameters.rejectedReason;
        apiService.get(text).then(function(response) {

                if (response)
                    deferred.resolve(response);
                else
                    deferred.reject("Something went wrong while processing your request. Please Contact Administrator.");
            },
            function(response) {
                deferred.reject(response);
            });
        return deferred.promise;
    };
    confServices.getOrders = getOrders;
    confServices.orderDetails = orderDetails;
    confServices.orderStatusChange = orderStatusChange;
    return confServices;

  }]);
})();
