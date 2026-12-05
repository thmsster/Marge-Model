/**
 * Система «Избранное» для карточек моделей.
 * Хранит данные в localStorage под ключом 'marge_favourites'.
 * Формат: массив объектов { id, name, img, imgStyle, details }
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'marge_favourites';
    const HEART_EMPTY = 'resourses/miniheart.svg';
    const HEART_FILLED = 'resourses/heart2.png';

    // ---- Работа с хранилищем ----
    function getFavourites() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch (e) {
            return [];
        }
    }

    function saveFavourites(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    function isFavourite(id) {
        return getFavourites().some((m) => m.id === id);
    }

    function addFavourite(model) {
        const list = getFavourites();
        if (!list.some((m) => m.id === model.id)) {
            list.push(model);
            saveFavourites(list);
        }
    }

    function removeFavourite(id) {
        const list = getFavourites().filter((m) => m.id !== id);
        saveFavourites(list);
    }

    // ---- Всплывающее уведомление ----
    function showToast(text) {
        let toast = document.getElementById('__favToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = '__favToast';
            toast.style.cssText =
                'position:fixed;bottom:40px;left:50%;transform:translateX(-50%) translateY(100px);' +
                'background:#970808;color:#fff;padding:12px 28px;border-radius:30px;' +
                'font-size:14px;font-family:Inter,Arial,sans-serif;opacity:0;' +
                'transition:all .35s ease;z-index:99999;pointer-events:none;' +
                'box-shadow:0 8px 24px rgba(0,0,0,0.25);';
            document.body.appendChild(toast);
        }
        toast.textContent = text;
        // принудительный reflow, чтобы transition сработал при повторном показе
        void toast.offsetWidth;
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';

        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(100px)';
        }, 2200);
    }

    // ---- Сбор данных о модели из карточки ----
    function extractModelFromCard(card) {
        const nameEl = card.querySelector('.model-description');
        const imgEl = card.querySelector('.image-wrapper .default-img');
        const details = [];
        card.querySelectorAll('.hover-details .detail-line').forEach((line) => {
            details.push(line.textContent.trim());
        });

        if (!nameEl || !imgEl) return null;

        const name = nameEl.textContent.trim();
        return {
            id: name.toLowerCase().replace(/\s+/g, '-'),
            name: name,
            img: imgEl.getAttribute('src'),
            imgStyle: imgEl.getAttribute('style') || '',
            details: details
        };
    }

    // ---- Инициализация сердечка в карточке ----
    function setupHeart(card, model) {
        const heart = card.querySelector('.mini-heart');
        if (!heart) return;

        const img = heart.querySelector('img');
        if (!img) return;

        // Устанавливаем исходное состояние
        const filled = isFavourite(model.id);
        img.src = filled ? HEART_FILLED : HEART_EMPTY;
        heart.dataset.active = filled ? '1' : '0';
        heart.setAttribute('role', 'button');
        heart.setAttribute('aria-label', filled ? 'Remove from favourites' : 'Add to favourites');
        heart.style.cursor = 'pointer';

        // Клик
        heart.addEventListener('click', function (e) {
            e.stopPropagation();
            e.preventDefault();

            const wasActive = heart.dataset.active === '1';
            if (wasActive) {
                removeFavourite(model.id);
                img.src = HEART_EMPTY;
                heart.dataset.active = '0';
                heart.setAttribute('aria-label', 'Add to favourites');
                showToast(`${model.name} removed from favourites`);
            } else {
                addFavourite(model);
                img.src = HEART_FILLED;
                heart.dataset.active = '1';
                heart.setAttribute('aria-label', 'Remove from favourites');
                showToast(`${model.name} added to favourites`);
            }
        });
    }

    // ---- Публичный API для страницы избранного ----
    window.MargeFavourites = {
        getFavourites,
        saveFavourites,
        removeFavourite,
        showToast,
        extractModelFromCard,
        setupHeart,
        HEART_EMPTY,
        HEART_FILLED
    };

    // ---- Автоинициализация на обычных страницах с моделями ----
    // (На favourites.html карточки строятся динамически — там вызываем setupHeart вручную.)
    function initPageHearts() {
        // Пропускаем страницу favourites.html — она сама управляет рендером
        if (document.body.dataset.page === 'favourites') return;

        document.querySelectorAll('.image-card').forEach((card) => {
            const model = extractModelFromCard(card);
            if (model) setupHeart(card, model);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPageHearts);
    } else {
        initPageHearts();
    }
})();