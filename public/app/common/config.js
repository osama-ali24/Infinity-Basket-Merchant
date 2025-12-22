/* eslint-disable no-unused-vars */
var appConfig = {
    title: 'Infinity Vendor',
    lang: 'en',
    dateFormat: 'dd/mm/yy',
    // apiBase: 'https://stagingapi.myinfinitybasket.com/api/v1/en/',
   apiBase: 'http://localhost:3930/api/v1/en/',
    // apiBase: 'https://api.myinfinitybasket.com/api/v1/en/',
   // apiBase: 'https://api.chickenlittle.pk/api/v1/en/'

    // apiBase: window.location.protocol + '//' + window.location.host + '/api/v1/en/',
};

var socketInfo = {

    // socketURL: 'https://stagingapi.myinfinitybasket.com/',
    //  socketURL: 'https://api.myinfinitybasket.com',
    // socketURL: 'https://api.chickenlittle.pk/api/v1/en/',
    socketURL: 'http://localhost:3930',
    //socketURL: 'http://115.167.75.117',
    newOrder: 'newOrder',
    merchantOrderCountRefresh: 'merchantOrderCountRefresh',
    merchantNotificationRead: 'merchantNotificationRead',
    orderCancelled: 'orderCancelled',
    merchantOrderCompleted: 'merchantOrderCompleted',
    adminNotificationEvent: 'adminNotificationEvent'
};
