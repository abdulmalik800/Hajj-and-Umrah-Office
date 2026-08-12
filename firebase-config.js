/**
 * إعداد Firebase — خطوة واحدة وتشتغل على كل الأجهزة
 *
 * 1) ادخل https://console.firebase.google.com وأنشئ مشروع مجاني
 * 2) Build → Realtime Database → Create Database → Start in test mode
 * 3) Project settings → Your apps → Web → انسخ الإعدادات والصقها هنا
 */

var FIREBASE_CONFIG = {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    databaseURL: 'https://YOUR_PROJECT-default-rtdb.firebaseio.com',
    projectId: 'YOUR_PROJECT',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:0000000000000000000000'
};

function isFirebaseConfigured() {
    return FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY';
}
