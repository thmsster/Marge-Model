/**
 * Валидация и отправка формы обратной связи.
 * Отправка идёт через FormSubmit.co на thmsster@gmail.com
 * (не требует серверной части, но требует однократного подтверждения
 * письма на thmsster@gmail.com при первой отправке).
 */
(function () {
    'use strict';

    const form = document.getElementById('feedbackForm');
    if (!form) return;

    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');

    // Конечная точка отправки (FormSubmit)
    const ENDPOINT = 'https://formsubmit.co/ajax/thmsster@gmail.com';

    // ---- Правила валидации ----
    const rules = {
        name: {
            validate: (v) => {
                if (!v.trim()) return 'Name is required';
                if (v.trim().length < 2) return 'Name must be at least 2 characters';
                if (!/^[A-Za-zА-Яа-яЁё\s\-']+$/.test(v.trim()))
                    return 'Only letters, spaces, hyphens and apostrophes allowed';
                return '';
            }
        },
        email: {
            validate: (v) => {
                if (!v.trim()) return 'Email is required';
                // Достаточно строгий, но не переусердствующий regex
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()))
                    return 'Enter a valid email (e.g. name@example.com)';
                return '';
            }
        },
        message: {
            validate: (v) => {
                if (!v.trim()) return 'Message is required';
                if (v.trim().length < 10)
                    return 'Message must be at least 10 characters';
                if (v.trim().length > 1000)
                    return 'Message must not exceed 1000 characters';
                return '';
            }
        }
    };

    // ---- Утилиты ----
    function getGroup(name) {
        return form.querySelector(`.form-group[data-field="${name}"]`);
    }

    function getErrorEl(group) {
        return group.querySelector('.field-error');
    }

    function setFieldState(name, error) {
        const group = getGroup(name);
        if (!group) return;

        const errorEl = getErrorEl(group);
        group.classList.remove('has-error', 'is-valid');

        if (error) {
            group.classList.add('has-error');
            errorEl.textContent = error;
        } else {
            group.classList.add('is-valid');
            errorEl.textContent = '';
        }
    }

    function validateField(name) {
        const input = form.querySelector(`[name="${name}"]`);
        if (!input || !rules[name]) return true;
        const error = rules[name].validate(input.value);
        setFieldState(name, error);
        return !error;
    }

    function validateAll() {
        return Object.keys(rules).map(validateField).every(Boolean);
    }

    function updateSubmitState() {
        const filled = Object.keys(rules).every((name) => {
            const input = form.querySelector(`[name="${name}"]`);
            return input && input.value.trim() !== '' && rules[name].validate(input.value) === '';
        });
        submitBtn.disabled = !filled;
    }

    // ---- Обработчики ----
    Object.keys(rules).forEach((name) => {
        const input = form.querySelector(`[name="${name}"]`);
        if (!input) return;

        // Валидация "на лету" после первого взаимодействия
        input.addEventListener('blur', () => {
            if (input.value.trim() !== '' || input.dataset.touched === '1') {
                input.dataset.touched = '1';
                validateField(name);
                updateSubmitState();
            }
        });

        input.addEventListener('input', () => {
            if (input.dataset.touched === '1') {
                validateField(name);
            }
            // Сбрасываем статус общего сообщения при новом вводе
            formStatus.textContent = '';
            formStatus.className = 'form-status';
            updateSubmitState();
        });
    });

    // ---- Сабмит ----
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        // Помечаем все поля как "тронутые" и валидируем
        Object.keys(rules).forEach((name) => {
            const input = form.querySelector(`[name="${name}"]`);
            if (input) input.dataset.touched = '1';
        });

        if (!validateAll()) {
            // фокус на первом ошибочном поле
            const firstError = form.querySelector('.form-group.has-error input');
            if (firstError) firstError.focus();
            formStatus.textContent = 'Please fix the errors above.';
            formStatus.classList.add('error');
            return;
        }

        // Отправка
        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'SENDING...';

        try {
            const payload = new FormData(form);
            // FormSubmit опции
            payload.append('_subject', 'New message from Marge Model site');
            payload.append('_template', 'table');
            payload.append('_captcha', 'false');

            const response = await fetch(ENDPOINT, {
                method: 'POST',
                body: payload,
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json().catch(() => ({}));
            if (data.success === 'false' || data.success === false) {
                throw new Error(data.message || 'Send failed');
            }

            formStatus.textContent = '✓ Thank you! Your message has been sent.';
            formStatus.classList.add('success');
            form.reset();

            // Сбрасываем визуальные состояния
            form.querySelectorAll('.form-group').forEach((g) => {
                g.classList.remove('has-error', 'is-valid');
            });
            form.querySelectorAll('input').forEach((i) => delete i.dataset.touched);
        } catch (err) {
            console.error(err);
            formStatus.textContent = '✕ Failed to send. Please try again later.';
            formStatus.classList.add('error');
        } finally {
            submitBtn.textContent = originalText;
            updateSubmitState();
        }
    });

    // Инициализация состояния кнопки
    updateSubmitState();
})();