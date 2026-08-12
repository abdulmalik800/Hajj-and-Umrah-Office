/**
 * واجهة الإدارة — نشر البرامج للتخزين السحابي
 * أي جهاز يدخل الموقع يشوف البرامج المنشورة
 */

function getSectionId() {
    var grid = document.getElementById('programs-grid');
    return grid ? grid.getAttribute('data-section-id') : '';
}

function getLocalStorageKey(sectionId) {
    return 'hajj_programs_' + sectionId;
}

function getProgramsFromLocalStorage(sectionId) {
    try {
        var saved = localStorage.getItem(getLocalStorageKey(sectionId));
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

function createProgramId() {
    return 'prog_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
}

function normalizeProgram(program) {
    if (!program.id) {
        program.id = createProgramId();
    }
    return program;
}

function updateAdminSectionStatus(sectionId, count) {
    var countBadge = document.getElementById('current-section-count');
    var titleHeading = document.getElementById('current-section-title');
    var boxTitle = document.getElementById('add-program-box-title');

    var sectionMeta = {
        'bus': { name: 'قسم البر (الحافلات)', icon: '🚌', page: '../bus.html' },
        'flight': { name: 'قسم الطيران', icon: '✈️', page: '../flight.html' },
        'cars': { name: 'قسم السيارات الخاصة', icon: '🚗', page: '../cars.html' },
        'installments': { name: 'قسم الأقساط', icon: '💳', page: '../installments.html' }
    };

    var meta = sectionMeta[sectionId] || { name: sectionId, icon: '📋', page: 'index.html' };
    if (countBadge) countBadge.textContent = 'عدد البرامج: ' + count;
    if (titleHeading) titleHeading.textContent = meta.icon + ' البرامج الحالية في: ' + meta.name;

    var previewLink = document.getElementById('admin-preview-link');
    if (previewLink) {
        previewLink.href = meta.page;
        previewLink.textContent = '👁 معاينة صفحة الزبائن';
    }
    if (boxTitle) boxTitle.textContent = '➕ إضافة برنامج جديد إلى ' + meta.name;
}

function showSetupBannerIfNeeded() {
    var banner = document.getElementById('firebase-setup-banner');
    if (!banner) return;

    if (isCloudStorageReady()) {
        banner.style.display = 'none';
    } else {
        banner.style.display = 'block';
    }
}

function persistSectionPrograms(sectionId, programs) {
    return saveProgramsForSection(sectionId, programs);
}

function loadPrograms() {
    var sectionId = getSectionId();
    var grid = document.getElementById('programs-grid');
    if (!sectionId || !grid) return Promise.resolve();

    showSetupBannerIfNeeded();

    if (!isCloudStorageReady()) {
        grid.innerHTML = '';
        showEmptyMessage();
        return Promise.resolve();
    }

    showProgramsLoading(grid);
    hideEmptyMessage();

    return fetchAllProgramsData()
        .then(function () {
            grid.innerHTML = '';
            var programs = getProgramsForSection(sectionId).map(normalizeProgram);

            programs.forEach(function (program) {
                grid.appendChild(createProgramCard(program));
            });

            updateAdminSectionStatus(sectionId, programs.length);
            showEmptyMessage();
        })
        .catch(function (error) {
            showProgramsError(grid, (error && error.message) || 'تعذّر تحميل البرامج.');
        });
}

function deleteProgram(programId) {
    var sectionId = getSectionId();
    if (!sectionId) return Promise.resolve();

    var programs = getProgramsForSection(sectionId).filter(function (p) {
        return p.id !== programId;
    });

    return persistSectionPrograms(sectionId, programs).then(function () {
        updateAdminSectionStatus(sectionId, programs.length);
    });
}

function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

function createProgramCard(program) {
    var article = document.createElement('article');
    article.className = 'program-card';
    article.setAttribute('data-program-id', program.id);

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
                '<button type="button" class="btn btn-edit" data-edit-id="' + escapeHtml(program.id) + '">✏️ تعديل</button>' +
                '<button type="button" class="btn btn-delete" data-delete-id="' + escapeHtml(program.id) + '">🗑 حذف</button>' +
            '</div>' +
        '</div>';

    return article;
}

function showEmptyMessage() {
    var grid = document.getElementById('programs-grid');
    if (!grid || grid.children.length > 0) return;
    if (grid.parentNode.querySelector('.programs-empty-message')) return;

    var empty = document.createElement('p');
    empty.className = 'programs-empty-message';
    empty.textContent = 'لا توجد برامج حالياً في هذا القسم.';
    grid.parentNode.insertBefore(empty, grid);
}

function hideEmptyMessage() {
    var grid = document.getElementById('programs-grid');
    if (!grid) return;
    var emptyMsg = grid.parentNode.querySelector('.programs-empty-message');
    if (emptyMsg) emptyMsg.remove();
}

function setupDeleteButtons() {
    var grid = document.getElementById('programs-grid');
    if (!grid) return;

    grid.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-delete-id]');
        if (!btn) return;

        var programId = btn.getAttribute('data-delete-id');
        var card = btn.closest('.program-card');
        if (!card) return;

        if (!confirm('هل تريد حذف هذا البرنامج؟')) return;

        btn.disabled = true;
        deleteProgram(programId)
            .then(function () {
                card.remove();
                showEmptyMessage();
            })
            .catch(function (error) {
                btn.disabled = false;
                alert((error && error.message) || 'تعذّر حذف البرنامج.');
            });
    });
}

function processSelectedImage(fileInput) {
    return new Promise(function (resolve) {
        if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
            resolve('');
            return;
        }

        var file = fileInput.files[0];
        if (!file.type.startsWith('image/')) {
            resolve('');
            return;
        }

        var reader = new FileReader();
        reader.onload = function (e) {
            var img = new Image();
            img.onload = function () {
                var canvas = document.createElement('canvas');
                var MAX_WIDTH = 1000;
                var MAX_HEIGHT = 1000;
                var width = img.width;
                var height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.onerror = function () {
                resolve(e.target.result);
            };
            img.src = e.target.result;
        };
        reader.onerror = function () {
            resolve('');
        };
        reader.readAsDataURL(file);
    });
}

function setupImagePreview() {
    var fileInput = document.getElementById('program-image');
    var previewContainer = document.getElementById('image-preview-container');
    var previewImg = document.getElementById('image-preview-img');
    var removeBtn = document.getElementById('remove-image-btn');

    if (!fileInput) return;

    fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
            var reader = new FileReader();
            reader.onload = function (e) {
                if (previewImg) previewImg.src = e.target.result;
                if (previewContainer) previewContainer.style.display = 'flex';
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            resetImagePreview();
        }
    });

    if (removeBtn) {
        removeBtn.addEventListener('click', function () {
            fileInput.value = '';
            resetImagePreview();
        });
    }
}

function resetImagePreview() {
    var previewContainer = document.getElementById('image-preview-container');
    var previewImg = document.getElementById('image-preview-img');
    if (previewImg) previewImg.src = '';
    if (previewContainer) previewContainer.style.display = 'none';
}

function setupAddProgramForm() {
    var form = document.getElementById('add-program-form');
    var grid = document.getElementById('programs-grid');
    var message = document.getElementById('add-program-message');

    if (!form || !grid) return;

    setupImagePreview();

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        if (!isCloudStorageReady()) {
            if (message) {
                message.textContent = 'يجب إعداد Firebase أولاً — راجع firebase-config.js';
                message.className = 'add-program-message add-program-message-error';
            }
            return;
        }

        var title = form.querySelector('[name="title"]').value.trim();
        var date = form.querySelector('[name="date"]').value.trim();
        var price = form.querySelector('[name="price"]').value.trim();

        if (!title || !date || !price) {
            if (message) {
                message.textContent = 'يرجى تعبئة عنوان البرنامج والتاريخ والسعر على الأقل.';
                message.className = 'add-program-message add-program-message-error';
            }
            return;
        }

        var submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
            var fileInput = form.querySelector('[name="image_file"]');
            var imageDataUrl = await processSelectedImage(fileInput);
            var sectionId = getSectionId();
            var programs = getProgramsForSection(sectionId).slice();

            programs.push({
                id: createProgramId(),
                title: title,
                image: imageDataUrl,
                date: date,
                duration: form.querySelector('[name="duration"]').value.trim(),
                madinah: form.querySelector('[name="madinah"]').value.trim(),
                makkah: form.querySelector('[name="makkah"]').value.trim(),
                price: price,
                services: form.querySelector('[name="services"]').value.trim()
            });

            await persistSectionPrograms(sectionId, programs);

            grid.appendChild(createProgramCard(programs[programs.length - 1]));
            form.reset();
            resetImagePreview();
            hideEmptyMessage();
            updateAdminSectionStatus(sectionId, programs.length);

            if (message) {
                message.textContent = 'تم النشر! كل الأجهزة تشوف البرنامج الآن.';
                message.className = 'add-program-message add-program-message-success';
            }

            grid.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } catch (error) {
            if (message) {
                message.textContent = (error && error.message) || 'تعذّر نشر البرنامج.';
                message.className = 'add-program-message add-program-message-error';
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

var currentEditingImageState = { keepsExisting: true, existingUrl: '' };

function initEditModal() {
    if (document.getElementById('edit-program-modal')) return;

    var modalHtml =
        '<div id="edit-program-modal" class="edit-modal-overlay" aria-hidden="true">' +
            '<div class="edit-modal-content" role="dialog" aria-labelledby="edit-modal-title">' +
                '<div class="edit-modal-header">' +
                    '<h3 id="edit-modal-title" class="edit-modal-title">✏️ تعديل بيانات البرنامج</h3>' +
                    '<button type="button" class="btn-close-modal" id="close-edit-modal-btn" aria-label="إغلاق">&times;</button>' +
                '</div>' +
                '<form id="edit-program-form" class="add-program-form">' +
                    '<input type="hidden" id="edit-program-id" name="id">' +
                    '<div class="form-row">' +
                        '<div class="form-group">' +
                            '<label for="edit-title">عنوان البرنامج</label>' +
                            '<input type="text" id="edit-title" name="title" required>' +
                        '</div>' +
                        '<div class="form-group">' +
                            '<label for="edit-image-file">تغيير الصورة (من الجهاز)</label>' +
                            '<input type="file" id="edit-image-file" name="image_file" accept="image/*">' +
                            '<div id="edit-image-preview-container" class="image-preview-container" style="display: none;">' +
                                '<img id="edit-image-preview-img" src="" alt="معاينة الصورة" class="image-preview-img">' +
                                '<button type="button" id="edit-remove-image-btn" class="btn-remove-image">إزالة الصورة ✖</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="form-row">' +
                        '<div class="form-group">' +
                            '<label for="edit-date">تاريخ السفر</label>' +
                            '<input type="text" id="edit-date" name="date" required>' +
                        '</div>' +
                        '<div class="form-group">' +
                            '<label for="edit-duration">مدة الرحلة</label>' +
                            '<input type="text" id="edit-duration" name="duration">' +
                        '</div>' +
                    '</div>' +
                    '<div class="form-row">' +
                        '<div class="form-group">' +
                            '<label for="edit-madinah">الإقامة في المدينة المنورة</label>' +
                            '<input type="text" id="edit-madinah" name="madinah">' +
                        '</div>' +
                        '<div class="form-group">' +
                            '<label for="edit-makkah">الإقامة في مكة المكرمة</label>' +
                            '<input type="text" id="edit-makkah" name="makkah">' +
                        '</div>' +
                    '</div>' +
                    '<div class="form-group">' +
                        '<label for="edit-price">السعر</label>' +
                        '<input type="text" id="edit-price" name="price" required>' +
                    '</div>' +
                    '<div class="form-group">' +
                        '<label for="edit-services">الخدمات المشمولة</label>' +
                        '<input type="text" id="edit-services" name="services">' +
                    '</div>' +
                    '<div class="edit-modal-actions">' +
                        '<button type="submit" class="btn btn-gold">حفظ التعديلات</button>' +
                        '<button type="button" class="btn btn-secondary" id="cancel-edit-modal-btn">إلغاء</button>' +
                    '</div>' +
                '</form>' +
            '</div>' +
        '</div>';

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    var modal = document.getElementById('edit-program-modal');
    var closeBtn = document.getElementById('close-edit-modal-btn');
    var cancelBtn = document.getElementById('cancel-edit-modal-btn');
    var fileInput = document.getElementById('edit-image-file');
    var previewContainer = document.getElementById('edit-image-preview-container');
    var previewImg = document.getElementById('edit-image-preview-img');
    var removeBtn = document.getElementById('edit-remove-image-btn');
    var form = document.getElementById('edit-program-form');

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
            var reader = new FileReader();
            reader.onload = function (e) {
                if (previewImg) previewImg.src = e.target.result;
                if (previewContainer) previewContainer.style.display = 'flex';
                currentEditingImageState.keepsExisting = false;
            };
            reader.readAsDataURL(fileInput.files[0]);
        }
    });

    removeBtn.addEventListener('click', function () {
        fileInput.value = '';
        if (previewImg) previewImg.src = '';
        if (previewContainer) previewContainer.style.display = 'none';
        currentEditingImageState.keepsExisting = false;
        currentEditingImageState.existingUrl = '';
    });

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var programId = document.getElementById('edit-program-id').value;
        var sectionId = getSectionId();
        if (!programId || !sectionId) return;

        var programs = getProgramsForSection(sectionId).slice();
        var progIndex = programs.findIndex(function (p) { return p.id === programId; });
        if (progIndex === -1) return;

        var updatedTitle = document.getElementById('edit-title').value.trim();
        var updatedDate = document.getElementById('edit-date').value.trim();
        var updatedPrice = document.getElementById('edit-price').value.trim();

        if (!updatedTitle || !updatedDate || !updatedPrice) {
            alert('يرجى تعبئة العنوان والتاريخ والسعر على الأقل.');
            return;
        }

        var submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
            var newImageDataUrl = '';
            if (fileInput.files && fileInput.files.length > 0) {
                newImageDataUrl = await processSelectedImage(fileInput);
            } else if (currentEditingImageState.keepsExisting) {
                newImageDataUrl = currentEditingImageState.existingUrl;
            }

            programs[progIndex].title = updatedTitle;
            programs[progIndex].image = newImageDataUrl;
            programs[progIndex].date = updatedDate;
            programs[progIndex].duration = document.getElementById('edit-duration').value.trim();
            programs[progIndex].madinah = document.getElementById('edit-madinah').value.trim();
            programs[progIndex].makkah = document.getElementById('edit-makkah').value.trim();
            programs[progIndex].price = updatedPrice;
            programs[progIndex].services = document.getElementById('edit-services').value.trim();

            await persistSectionPrograms(sectionId, programs);

            var oldCard = document.querySelector('[data-program-id="' + programId + '"]');
            if (oldCard) {
                var newCard = createProgramCard(programs[progIndex]);
                oldCard.parentNode.replaceChild(newCard, oldCard);
                newCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }

            closeModal();
        } catch (error) {
            alert((error && error.message) || 'تعذّر حفظ التعديلات.');
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

function setupEditButtons() {
    var grid = document.getElementById('programs-grid');
    if (!grid) return;

    grid.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-edit-id]');
        if (!btn) return;
        openEditModal(btn.getAttribute('data-edit-id'));
    });
}

function openEditModal(programId) {
    initEditModal();
    var sectionId = getSectionId();
    var program = getProgramsForSection(sectionId).find(function (p) { return p.id === programId; });
    if (!program) return;

    document.getElementById('edit-program-id').value = program.id;
    document.getElementById('edit-title').value = program.title || '';
    document.getElementById('edit-date').value = program.date || '';
    document.getElementById('edit-duration').value = program.duration || '';
    document.getElementById('edit-madinah').value = program.madinah || '';
    document.getElementById('edit-makkah').value = program.makkah || program.hotel || '';
    document.getElementById('edit-price').value = program.price || '';
    document.getElementById('edit-services').value = program.services || '';

    var fileInput = document.getElementById('edit-image-file');
    var previewContainer = document.getElementById('edit-image-preview-container');
    var previewImg = document.getElementById('edit-image-preview-img');

    fileInput.value = '';
    currentEditingImageState.keepsExisting = true;
    currentEditingImageState.existingUrl = program.image || '';

    if (program.image) {
        if (previewImg) previewImg.src = program.image;
        if (previewContainer) previewContainer.style.display = 'flex';
    } else {
        if (previewImg) previewImg.src = '';
        if (previewContainer) previewContainer.style.display = 'none';
    }

    var modal = document.getElementById('edit-program-modal');
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('edit-title').focus();
}

function migrateLocalProgramsIfNeeded() {
    if (!isCloudStorageReady()) return Promise.resolve();

    return fetchAllProgramsData().then(function (data) {
        var migrations = [];

        VALID_SECTIONS.forEach(function (sectionId) {
            var cloudPrograms = data[sectionId] || [];
            var localPrograms = getProgramsFromLocalStorage(sectionId);

            if (cloudPrograms.length === 0 && localPrograms.length > 0) {
                migrations.push(
                    saveProgramsForSection(sectionId, localPrograms.map(normalizeProgram)).then(function () {
                        localStorage.removeItem(getLocalStorageKey(sectionId));
                    })
                );
            }
        });

        if (migrations.length === 0) return;
        programsDataCache = null;
        return Promise.all(migrations);
    });
}

function setupAdminAuthAndTabs() {
    var authBox = document.getElementById('admin-auth-box');
    var dashboardContent = document.getElementById('admin-dashboard-content');
    var loginForm = document.getElementById('admin-login-form');
    var pinInput = document.getElementById('admin-pin-input');
    var authError = document.getElementById('admin-auth-error');
    var logoutBtn = document.getElementById('admin-logout-btn');
    var tabs = document.getElementById('admin-tabs');

    if (!authBox || !dashboardContent) return;

    var DEFAULT_PIN = '1234';

    function checkAuth() {
        showSetupBannerIfNeeded();

        var isAuth = sessionStorage.getItem('hajj_admin_auth') === 'true';
        if (isAuth) {
            authBox.style.display = 'none';
            dashboardContent.style.display = 'block';
            if (logoutBtn) logoutBtn.style.display = 'inline-block';
            migrateLocalProgramsIfNeeded().finally(function () {
                loadPrograms();
            });
        } else {
            authBox.style.display = 'block';
            dashboardContent.style.display = 'none';
            if (logoutBtn) logoutBtn.style.display = 'none';
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var enteredPin = pinInput.value.trim();
            if (enteredPin === DEFAULT_PIN) {
                sessionStorage.setItem('hajj_admin_auth', 'true');
                if (authError) authError.textContent = '';
                checkAuth();
            } else {
                if (authError) authError.textContent = 'الرمز السرّي غير صحيح! الرمز الافتراضي هو 1234';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
            sessionStorage.removeItem('hajj_admin_auth');
            checkAuth();
        });
    }

    if (tabs) {
        tabs.addEventListener('click', function (e) {
            var tabBtn = e.target.closest('.admin-tab');
            if (!tabBtn) return;

            var section = tabBtn.getAttribute('data-section');
            var grid = document.getElementById('programs-grid');
            if (!grid || !section) return;

            tabs.querySelectorAll('.admin-tab').forEach(function (btn) {
                btn.classList.remove('active');
            });
            tabBtn.classList.add('active');
            grid.setAttribute('data-section-id', section);
            loadPrograms();
        });
    }

    checkAuth();
}

document.addEventListener('DOMContentLoaded', function () {
    setupAdminAuthAndTabs();
    setupAddProgramForm();
    setupDeleteButtons();
    setupEditButtons();
});
