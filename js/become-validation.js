/**
 * «Become a Model» form → Forminit (forminit.com).
 * Form ID: lqc5gw32lmd
 *
 * - Валидация полей и файлов — как раньше.
 * - Отправка — через официальный SDK Forminit (script tag → window.Forminit).
 * - Успех определяется ТОЛЬКО по data.hashId (не по res.ok).
 * - Всплывающее окно (попап) сохраняется.
 */
(function () {
    'use strict';

    const FORM_ID = 'lqc5gw32lmd';           // Forminit Form ID (публичный)
    const MAX_TOTAL_MB = 24;                 // Forminit лимит: 25 МБ на весь запрос, оставляем запас
    const MAX_FILES = 10;
    const MAX_FILE_MB = 10;
    const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

    const form = document.getElementById('becomeForm');
    if (!form) return;

    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');

    // ---------- Правила валидации ----------
    const rules = {
        name: {
            validate: (v) => {
                if (!v.trim()) return 'Name is required';
                if (v.trim().length < 2) return 'Name must be at least 2 characters';
                if (!/^[A-Za-zА-Яа-яЁё\s\-'.]+$/.test(v.trim()))
                    return "Only letters, spaces, hyphens, apostrophes and periods";
                return '';
            }
        },
        surname: {
            validate: (v) => {
                if (!v.trim()) return 'Surname is required';
                if (v.trim().length < 2) return 'Surname must be at least 2 characters';
                if (!/^[A-Za-zА-Яа-яЁё\s\-'.]+$/.test(v.trim()))
                    return "Only letters, spaces, hyphens, apostrophes and periods";
                return '';
            }
        },
        email: {
            validate: (v) => {
                if (!v.trim()) return 'Email is required';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()))
                    return 'Please enter a valid email address';
                return '';
            }
        },
        contact: {
            validate: (v) => {
                if (!v.trim()) return 'Phone is required';
                const cleaned = v.replace(/[\s\-()]/g, '');
                if (!/^\+\d{7,15}$/.test(cleaned))
                    return 'Please enter a valid phone number with the country code (e.g. +375291234567)';
                return '';
            }
        },
        country: {
            validate: (v) => {
                if (!v.trim()) return 'Country is required';
                if (!/^[A-Z]{2}$/.test(v.trim()))
                    return 'Please choose a two-letter country code (e.g. BY, US, GB)';
                return '';
            }
        },
        biography: {
            validate: (v) => {
                if (!v.trim()) return 'Biography is required';
                if (v.trim().length < 10) return 'Biography must be at least 10 characters';
                if (v.trim().length > 500) return 'Biography must not exceed 500 characters';
                return '';
            }
        }
    };

    // ---------- Файлы ----------
    const dropzone = document.getElementById('dropzone');
    const dropzoneText = document.getElementById('dropzoneText');
    const fileInput = document.getElementById('fileInput');
    const filesError = document.getElementById('filesError');

    let selectedFiles = [];

    function formatBytes(b) {
        return b < 1024 * 1024 ? (b / 1024).toFixed(0) + ' KB' : (b / (1024 * 1024)).toFixed(1) + ' MB';
    }
    function totalSize(arr) { return arr.reduce((s, f) => s + f.size, 0); }

    function updateDropzoneUI() {
        if (!selectedFiles.length) {
            dropzoneText.textContent = 'DROP FILES HERE OR CLICK TO UPLOAD (MAX 10 FILES, TOTAL ≤ 24 MB)';
            dropzone.classList.remove('has-files');
        } else {
            dropzoneText.textContent =
                `✓ ${selectedFiles.length} file(s) — ${formatBytes(totalSize(selectedFiles))} / 24 MB`;
            dropzone.classList.add('has-files');
        }
    }

    function showFilesError(msg) {
        if (msg) {
            filesError.textContent = msg;
            filesError.classList.add('show');
            dropzone.classList.add('has-error');
        } else {
            filesError.textContent = '';
            filesError.classList.remove('show');
            dropzone.classList.remove('has-error');
        }
    }

    function handleFiles(list) {
        showFilesError('');
        const incoming = Array.from(list);
        const errs = [];
        const ok = [];

        for (const f of incoming) {
            const ext = (f.name.split('.').pop() || '').toLowerCase();
            if (!ALLOWED_EXT.includes(ext)) { errs.push(`${f.name}: unsupported format`); continue; }
            if (f.size > MAX_FILE_MB * 1024 * 1024) { errs.push(`${f.name}: > ${MAX_FILE_MB} MB`); continue; }
            ok.push(f);
        }

        let combined = [...selectedFiles, ...ok];
        if (combined.length > MAX_FILES) { errs.push(`Maximum ${MAX_FILES} files`); combined = combined.slice(0, MAX_FILES); }
        if (totalSize(combined) > MAX_TOTAL_MB * 1024 * 1024) {
            errs.push(`Total size must be ≤ 24 MB`);
            while (combined.length && totalSize(combined) > MAX_TOTAL_MB * 1024 * 1024) combined.pop();
        }

        selectedFiles = combined;
        updateDropzoneUI();
        if (errs.length) showFilesError(errs.join('; '));
        updateSubmitState();
    }

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault(); dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) handleFiles(fileInput.files);
        fileInput.value = '';
    });

    // ---------- Валидация полей ----------
    function getGroup(name) { return form.querySelector(`.form-group[data-field="${name}"]`); }

    function setFieldState(name, error) {
        const group = getGroup(name); if (!group) return;
        const errorEl = group.querySelector('.field-error');
        group.classList.remove('has-error', 'is-valid');
        if (error) { group.classList.add('has-error'); errorEl.textContent = error; }
        else { group.classList.add('is-valid'); errorEl.textContent = ''; }
    }

    function validateField(name) {
        const input = form.querySelector(`[name$="${name}"]`) ||
                      form.querySelector(`[data-field="${name}"] input`);
        if (!input || !rules[name]) return true;
        const error = rules[name].validate(input.value);
        setFieldState(name, error);
        return !error;
    }

    function validateAll() { return Object.keys(rules).map(validateField).every(Boolean); }

    function updateSubmitState() {
        const ok = Object.keys(rules).every((n) => {
            const input = form.querySelector(`[data-field="${n}"] input`);
            return input && rules[n].validate(input.value) === '';
        });
        submitBtn.disabled = !ok;
    }

    Object.keys(rules).forEach((name) => {
        const input = form.querySelector(`[data-field="${name}"] input`);
        if (!input) return;
        input.addEventListener('blur', () => {
            if (input.value.trim() !== '' || input.dataset.touched === '1') {
                input.dataset.touched = '1';
                validateField(name);
                updateSubmitState();
            }
        });
        input.addEventListener('input', () => {
            if (input.dataset.touched === '1') validateField(name);
            formStatus.textContent = '';
            formStatus.className = 'form-status';
            updateSubmitState();
        });
    });

    // ---------- Всплывающее окно ----------
    function showSuccessPopup() {
        if (document.getElementById('__fsSuccessPopup')) return;

        const overlay = document.createElement('div');
        overlay.id = '__fsSuccessPopup';
        overlay.style.cssText =
            'position:fixed;inset:0;background:rgba(0,0,0,0.55);' +
            'display:flex;align-items:center;justify-content:center;' +
            'z-index:99999;opacity:0;transition:opacity .3s ease;';

        const box = document.createElement('div');
        box.style.cssText =
            'background:#fff;padding:40px 50px;border-radius:16px;' +
            'text-align:center;max-width:380px;width:90%;' +
            'box-shadow:0 20px 60px rgba(0,0,0,0.3);' +
            'transform:scale(0.9);transition:transform .3s ease;';

        const icon = document.createElement('div');
        icon.textContent = '✓';
        icon.style.cssText =
            'font-size:56px;color:#2e9e4f;line-height:1;margin-bottom:16px;font-weight:bold;' +
            "font-family:'Inter', Arial, sans-serif;";

        const title = document.createElement('h3');
        title.textContent = 'APPLICATION SENT';
        title.style.cssText =
            "margin:0 0 12px;font-size:22px;color:#000;letter-spacing:2px;" +
            "font-family:'CHOCOGOM', sans-serif;font-weight:bold;";

        const msg = document.createElement('p');
        msg.textContent = 'Thank you! We will contact you soon.';
        msg.style.cssText =
            "margin:0;font-size:15px;color:#666;line-height:1.5;" +
            "font-family:'Inter', Arial, sans-serif;";

        box.appendChild(icon);
        box.appendChild(title);
        box.appendChild(msg);
        overlay.appendChild(box);
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            box.style.transform = 'scale(1)';
        });

        setTimeout(() => {
            overlay.style.opacity = '0';
            box.style.transform = 'scale(0.9)';
            setTimeout(() => overlay.remove(), 300);
        }, 3000);
    }

    // ---------- Отправка ----------
    let isSending = false;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSending) return;                 // защита от двойного клика (синхронно)
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        Object.keys(rules).forEach((n) => {
            const input = form.querySelector(`[data-field="${n}"] input`);
            if (input) input.dataset.touched = '1';
        });

        if (!validateAll()) {
            const firstError = form.querySelector('.form-group.has-error input');
            if (firstError) firstError.focus();
            formStatus.textContent = 'Please fix the errors above.';
            formStatus.classList.add('error');
            return;
        }

        if (totalSize(selectedFiles) > MAX_TOTAL_MB * 1024 * 1024) {
            showFilesError('Total file size must be ≤ 24 MB.');
            return;
        }

        isSending = true;
        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'SENDING';

        try {
            const fd = new FormData(form);

            // Файлы: добавляем вручную, т.к. hidden input мог быть очищен
            selectedFiles.forEach((f) => fd.append('fi-file-attachment[]', f));

            // Нормализуем апострофы в sender-именах (требование Forminit)
            ['fi-sender-firstName', 'fi-sender-lastName'].forEach((k) => {
                const v = fd.get(k);
                if (typeof v === 'string') fd.set(k, v.replace(/[\u2018\u2019]/g, "'"));
            });

            const forminit = new Forminit();
            const { data, error } = await forminit.submit(FORM_ID, fd);

            if (error) {
                throw error;
            }
            if (typeof data?.hashId !== 'string') {
                throw new Error('Unexpected response from server');
            }

            // ✅ Успех — показываем попап
            showSuccessPopup();

            form.reset();
            selectedFiles = [];
            updateDropzoneUI();
            showFilesError('');
            form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('has-error', 'is-valid'));
            form.querySelectorAll('input').forEach((i) => delete i.dataset.touched);

        } catch (err) {
            console.error('Forminit error:', err);
            formStatus.textContent =
                '✕ ' + (err.message || 'Failed to send. Please try again.');
            formStatus.classList.add('error');
        } finally {
            isSending = false;
            submitBtn.textContent = originalText;
            updateSubmitState();
        }
    });

    updateDropzoneUI();
    updateSubmitState();
})();