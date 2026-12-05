/* Рендер страницы избранного */
(function () {
    const container = document.getElementById('favouritesContainer');
    const emptyMsg = document.getElementById('favouritesEmpty');
    if (!container) return;

    function createCard(model) {
        const card = document.createElement('div');
        card.className = 'image-card';

        const wrapper = document.createElement('div');
        wrapper.className = 'image-wrapper';

        const img = document.createElement('img');
        img.className = 'default-img';
        img.src = model.img;
        img.alt = model.name;
        if (model.imgStyle) img.setAttribute('style', model.imgStyle);
        wrapper.appendChild(img);

        const footer = document.createElement('div');
        footer.className = 'image-footer';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'model-description';
        nameSpan.textContent = model.name;

        const miniHeart = document.createElement('div');
        miniHeart.className = 'mini-heart';
        const heartImg = document.createElement('img');
        // Все модели на этой странице — уже избранные, значит сердечко красное
        heartImg.src = window.MargeFavourites.HEART_FILLED;
        heartImg.alt = 'heart';
        miniHeart.appendChild(heartImg);

        footer.appendChild(nameSpan);
        footer.appendChild(miniHeart);

        const details = document.createElement('div');
        details.className = 'hover-details';
        (model.details || []).forEach((line) => {
            const div = document.createElement('div');
            div.className = 'detail-line';
            div.textContent = line;
            details.appendChild(div);
        });

        card.appendChild(wrapper);
        card.appendChild(footer);
        card.appendChild(details);
        return card;
    }

    function render() {
        const list = window.MargeFavourites.getFavourites();
        container.innerHTML = '';

        if (list.length === 0) {
            emptyMsg.style.display = 'block';
            return;
        }
        emptyMsg.style.display = 'none';

        list.forEach((model) => {
            const card = createCard(model);
            container.appendChild(card);
            window.MargeFavourites.setupHeart(card, model);

            // Особый обработчик: при удалении с этой страницы — перерисовать
            const heart = card.querySelector('.mini-heart');
            const originalHandler = heart.onclick;
            // Переопределяем через addEventListener в фазу capture, чтобы после клика перерисовать
            heart.addEventListener('click', function () {
                // Ждём, пока favourites.js выполнит удаление, и перерисовываем
                setTimeout(render, 0);
            });
        });
    }

    render();
})();