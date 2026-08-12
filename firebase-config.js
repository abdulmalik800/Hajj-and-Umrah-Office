/**
 * إعداد Firebase — مشروع Hajj and Umrah Office
 */

var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAxTZ2uhhfnw0IczTwdvP8BNA-nvRc1090',
    authDomain: 'hajj-and-umrah-office.firebaseapp.com',
    databaseURL: 'https://hajj-and-umrah-office-default-rtdb.firebaseio.com',
    projectId: 'hajj-and-umrah-office',
    storageBucket: 'hajj-and-umrah-office.firebasestorage.app',
    messagingSenderId: '698494993887',
    appId: '1:698494993887:web:c8beda259565783219b06a'
};

function isFirebaseConfigured() {
    return FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY';
}
