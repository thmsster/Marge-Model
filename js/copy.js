document.addEventListener('DOMContentLoaded', function () {
    const items = document.querySelectorAll('.icon-item[data-copy]');

    // Создаём элемент уведомления
    const toast = document.createElement('div');
    toast.className = 'copy-toast';
    toast.textContent = 'Скопировано';
    document.body.appendChild(toast);

    items.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault(); // отменяем переход по ссылке

            const textToCopy = this.getAttribute('data-copy');

            // Копируем в буфер обмена
            navigator.clipboard.writeText(textToCopy).then(() => {
                // Показываем уведомление
                toast.classList.add('show');

                // Скрываем через 2 секунды
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 2000);
            }).catch(err => {
                console.error('Не удалось скопировать: ', err);
            });
        });
    });
});