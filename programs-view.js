/**
 * واجهة المستخدم — عرض البرامج من التخزين السحابي
 * كل زائر على أي جهاز يشوف نفس البرامج
 */

function getSectionId() {
    var grid = document.getElementById('programs-grid');
    return grid ? grid.getAttribute('data-section-id') : '';
}

function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

function createProgramCard(program) {
    var article = document.createElement('article');
    article.className = 'program-card';
    article.setAttribute('data-program-id', program.id || '');

    var defaultImg = 'https://images.unsplash.com/photo-1513072064285-240f87fa81e8?auto=format&fit=crop&w=600&q=80';
    var imageUrl = program.image || defaultImg;
    var title = escapeHtml(program.title);
    var date = escapeHtml(program.date);
    var duration = escapeHtml(program.duration || '—');
    var madinah = escapeHtml(program.madinah || '—');
    var makkah = escapeHtml(program.makkah || program.hotel || '—');
    var price = escapeHtml(program.price);
    var services = escapeHtml(program.services || '—');

    article.innerHTML =
        '<div class="program-card-image">' +
            '<img src="' + escapeHtml(imageUrl) + '" alt="' + title + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + defaultImg + '\';">' +
        '</div>' +
        '<div class="program-card-body">' +
            '<h3 class="program-card-title">' + title + '</h3>' +
            '<ul class="program-details">' +
                '<li><strong>تاريخ السفر:</strong> ' + date + '</li>' +
                '<li><strong>مدة الرحلة:</strong> ' + duration + '</li>' +
                '<li><strong>الإقامة في المدينة المنورة:</strong> ' + madinah + '</li>' +
                '<li><strong>الإقامة في مكة المكرمة:</strong> ' + makkah + '</li>' +
                '<li><strong>السعر:</strong> ' + price + '</li>' +
                '<li><strong>الخدمات:</strong> ' + services + '</li>' +
            '</ul>' +
            '<div class="program-card-actions">' +
                '<a href="#site-footer" class="btn btn-primary">احجز الآن</a>' +
            '</div>' +
        '</div>';

    return article;
}

function hideEmptyMessage() {
    var grid = document.getElementById('programs-grid');
    if (!grid) return;
    var emptyMsg = grid.parentNode.querySelector('.programs-empty-message');
    if (emptyMsg) emptyMsg.remove();
}

function showEmptyMessage() {
    var grid = document.getElementById('programs-grid');
    if (!grid || grid.children.length > 0) return;
    if (grid.parentNode.querySelector('.programs-empty-message')) return;

    var empty = document.createElement('p');
    empty.className = 'programs-empty-message';
    empty.textContent = 'لا توجد برامج حالياً في هذا القسم. تابعنا لاحقاً.';
    grid.parentNode.insertBefore(empty, grid);
}

function loadPrograms() {
    var sectionId = getSectionId();
    var grid = document.getElementById('programs-grid');
    if (!sectionId || !grid) return;

    if (!isCloudStorageReady()) {
        showProgramsError(grid, 'الموقع لم يُربط بعد بالتخزين السحابي. تواصل مع الإدارة.');
        return;
    }

    showProgramsLoading(grid);
    hideEmptyMessage();

    fetchAllProgramsData()
        .then(function () {
            grid.innerHTML = '';
            getProgramsForSection(sectionId).forEach(function (program) {
                grid.appendChild(createProgramCard(program));
            });
            showEmptyMessage();
        })
        .catch(function () {
            showProgramsError(grid, 'تعذّر تحميل البرامج. حاول تحديث الصفحة.');
        });
}

document.addEventListener('DOMContentLoaded', loadPrograms);
