/**
 * Created by Mushahid on 3/29/2018.
 */
(function () {
    angular.module('merchantStatement').controller("merchantStatementController", merchantStatementController);

    merchantStatementController.$inject = ['$scope', 'toastr', '$state', 'localStorageService', 'statementServices', 'usSpinnerService'];

    function merchantStatementController($scope, toastr, $state, localStorageService, statementServices, usSpinnerService) {
        var ctg = this;
        ctg.itemsPerPage = 10;
        ctg.merchantStatements = [];
        ctg.show = '';
        ctg.getStatements = getStatements;
        ctg.tableState = "";
        ctg.showingTotalEntries = 0;

        ctg.currentUser = localStorageService.get('user');


        function getStatements(tableState) {
            ctg.tableState = tableState;
            usSpinnerService.spin('spinner-1');
            ctg.noDataFound = false;
            var pagination = tableState.pagination;
            var start = pagination.start || 0;
            var number = pagination.number || 10;
            var params = {
                offset: start,
                limit: number
            };

            ctg.showingCurrentEntries = params.offset + 1;

            if (ctg.show == "") {
                params.limit = 10;
                ctg.itemsPerPage = 10;
            } else if (ctg.show == "20") {
                params.limit = 20;
                ctg.itemsPerPage = 20;
            } else if (ctg.show == "30") {
                params.limit = 30;
                ctg.itemsPerPage = 30;
            } else if (ctg.show == "40") {
                params.limit = 40;
                ctg.itemsPerPage = 40;
            } else if (ctg.show == "50") {
                params.limit = 50;
                ctg.itemsPerPage = 50;
            }
            return statementServices.getStatements(params).then(function (res) {
                if (res.success == "1") {
                    usSpinnerService.stop('spinner-1');
                    ctg.currentPage = Math.floor(tableState.pagination.start / tableState.pagination.number);
                    tableState.pagination.numberOfPages = Math.ceil(res.data.totalRecords/ctg.itemsPerPage);
                    ctg.merchantStatements = res.data.statements;

                    ctg.startDate = (moment(res.data.startDate * 1000).format('MMM DD', 'locale'));
                    ctg.endDate = (moment(res.data.endDate * 1000).format('MMM DD, YYYY', 'locale'));
                    ctg.totalReceivableAmount = res.data.totalReceivableAmount;

                    angular.forEach(ctg.merchantStatements, function (statement, key) {
                        statement.orderDate = (moment(statement.orderDate * 1000).format('MMM DD, YYYY', 'locale'));
                    });

                    if(ctg.currentPage == 0){
                        ctg.showingTotalEntries = res.data.statements.length;
                    } else {
                        ctg.showingTotalEntries = 1;
                        if(res.data.statements.length < ctg.itemsPerPage) {
                            ctg.showingTotalEntries = res.data.totalRecords;
                        } else {
                            ctg.showingTotalEntries = (res.data.statements.length * (ctg.currentPage+1));
                        }
                    }

                    ctg.totalRecords = res.data.totalRecords;
                    if (res.data.statements < 1){
                        ctg.noDataFound = true;
                    }
                } else {
                    usSpinnerService.stop('spinner-1');
                    toastr.error(res.message, "Monthly Statement");
                    if (res.response == 401) {
                        $state.go('login');
                    }
                }
            });
        }

    }
})();
