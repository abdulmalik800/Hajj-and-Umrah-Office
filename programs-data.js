/**
 * قراءة وحفظ البرامج من Firebase (تخزين سحابي — بدون قاعدة بيانات)
 * الأدmin ينشر → كل الأجهزة تشوف
 */

var VALID_SECTIONS = ['bus', 'flight', 'cars', 'installments'];
var programsDataCache = null;
var firebaseReady = false;

function getEmptyProgramsData() {
    return {
        bus: [],
        flight: [],
        cars: [],
        installments: []
    };
}

function normalizeAllProgramsData(data) {
    var normalized = getEmptyProgramsData();
    VALID_SECTIONS.forEach(function (sectionId) {
        normalized[sectionId] = Array.isArray(data && data[sectionId]) ? data[sectionId] : [];
    });
    return normalized;
}

function initFirebaseApp() {
    if (!isFirebaseConfigured()) return false;
    if (typeof firebase === 'undefined') return false;
    if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
    }
    firebaseReady = true;
    return true;
}

function getProgramsDatabaseRef() {
    if (!initFirebaseApp()) {
        throw new Error('Firebase غير مُعدّ بعد');
    }
    return firebase.database().ref('programs');
}

function fetchAllProgramsData() {
    if (!initFirebaseApp()) {
        return Promise.reject(new Error('يجب إعداد Firebase أولاً — راجع firebase-config.js'));
    }

    return getProgramsDatabaseRef().once('value').then(function (snapshot) {
        programsDataCache = normalizeAllProgramsData(snapshot.val() || {});
        return programsDataCache;
    });
}

function getProgramsForSection(sectionId) {
    if (!programsDataCache) return [];
    return Array.isArray(programsDataCache[sectionId]) ? programsDataCache[sectionId] : [];
}

function saveProgramsForSection(sectionId, programs) {
    if (!initFirebaseApp()) {
        return Promise.reject(new Error('يجب إعداد Firebase أولاً'));
    }

    return getProgramsDatabaseRef()
        .child(sectionId)
        .set(programs)
        .then(function () {
            if (!programsDataCache) {
                programsDataCache = getEmptyProgramsData();
            }
            programsDataCache[sectionId] = programs;
        });
}

function showProgramsLoading(grid) {
    if (!grid) return;
    grid.innerHTML = '<p class="programs-loading">جاري تحميل البرامج...</p>';
}

function showProgramsError(grid, message) {
    if (!grid) return;
    grid.innerHTML = '<p class="programs-error">' + message + '</p>';
}

function isCloudStorageReady() {
    return isFirebaseConfigured() && typeof firebase !== 'undefined';
}
