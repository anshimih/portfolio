'use strict';

// ===== Настройки =====

const REVIEWS_STORAGE_KEY = 'portfolio-reviews';

// Названия файлов из images/content БЕЗ расширения: подходящее (jpg, png, jpeg, webp)
// находится само. В alt опиши, что нарисовано на картинке: это читает скринридер.
const WORK_EXTENSIONS = ['jpg', 'png', 'jpeg', 'webp'];
const WORKS = [
    { name: 'work',  alt: '3D-рендер: потёртый сине-зелёный седан, припаркованный во дворе среди зелени' },
    { name: 'work1', alt: '3D-рендер: рыболовное судно BM-28 ночью, борт освещён прожекторами, на тёмной воде блики' },
    { name: 'work2', alt: '3D-модель судна VOS Hunter с красно-белым корпусом и большими кабельными барабанами на палубе' },
    { name: 'work3', alt: '3D-модель глубоководного аппарата Triton Submarines с прозрачной кабиной-сферой и манипуляторами' },
    { name: 'work4', alt: '3D-рендер: марсоход с солнечными панелями на красной каменистой поверхности' },
    { name: 'work5', alt: '3D-рендер: жёлтый исследовательский батискаф с яркими прожекторами под водой' },
    { name: 'work6', alt: '3D-рендер: бело-чёрный электрический самолёт вертикального взлёта с множеством винтов над облаками' },
    { name: 'work7', alt: '3D-рендер: настольный калькулятор с тёмным корпусом и оранжевыми клавишами памяти' },
    { name: 'work8', alt: '3D-модель пистолета с потёртым металлом и текстурированной рукоятью на чёрном фоне' }
];

// Отзывы, которые есть на сайте всегда (их нельзя удалить)
const DEFAULT_REVIEWS = [
    { id: 'default-2', author: 'Мария Смирнова', date: '2024-06-20', text: 'Очень талантливый художник. Детализация на высшем уровне. Буду обращаться еще!' },
    { id: 'default-3', author: 'Дмитрий Петров', date: '2024-07-10', text: 'Профессиональный подход к делу. Текстуры и материалы выглядят реалистично.' }
];

// ===== Вспомогательные функции =====

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// GSAP подключается с CDN. Если он не загрузился или у пользователя
// включено «уменьшить движение», анимации просто пропускаются.
const canAnimate = () => Boolean(window.gsap) && !prefersReducedMotion();

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDate(isoDate) {
    const date = new Date(isoDate + 'T00:00:00Z');
    if (Number.isNaN(date.getTime())) return String(isoDate);
    return date.toLocaleDateString('ru-RU', { timeZone: 'UTC' });
}

function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
        console.warn('Не удалось прочитать localStorage:', error);
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.warn('Не удалось записать в localStorage:', error);
        return false;
    }
}

// ===== Анимации (GSAP) =====

function initIntroAnimation() {
    if (!canAnimate()) return;

    window.gsap.from('.hero__name', { y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power2.out' });
    window.gsap.from('.hero__subtitle', { y: 20, opacity: 0, duration: 0.8, delay: 0.4, ease: 'power2.out' });
}

function initScrollReveal() {
    if (!canAnimate() || !('IntersectionObserver' in window)) return;

    const windows = document.querySelectorAll('main .window');
    window.gsap.set(windows, { opacity: 0, y: 40 });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            window.gsap.to(entry.target, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.1 });

    windows.forEach((element) => observer.observe(element));
}

// ===== Галерея работ =====

function initGallery() {
    const image = document.querySelector('#projectImage');
    const counter = document.querySelector('#workCounter');
    const nextButton = document.querySelector('#nextWork');
    if (!image || !counter || !nextButton) return;

    let currentWork = 0;

    const setSource = (extensionIndex) => {
        image.dataset.extIndex = extensionIndex;
        image.src = `images/content/${WORKS[currentWork].name}.${WORK_EXTENSIONS[extensionIndex]}`;
    };

    const showWork = (index) => {
        currentWork = (index + WORKS.length) % WORKS.length;
        image.alt = WORKS[currentWork].alt;
        counter.textContent = `Работа ${currentWork + 1} из ${WORKS.length}`;
        setSource(0);

        if (canAnimate()) {
            window.gsap.fromTo(image, { opacity: 0 }, { opacity: 1, duration: 0.4 });
        }
    };

    // Файл не найден: пробуем следующее расширение
    image.addEventListener('error', () => {
        const next = Number(image.dataset.extIndex || 0) + 1;
        if (next < WORK_EXTENSIONS.length) {
            setSource(next);
        } else {
            console.error(`Не найден файл картинки: ${WORKS[currentWork].name}`);
        }
    });

    nextButton.addEventListener('click', () => showWork(currentWork + 1));
}

// ===== Модальные окна (<dialog>) =====

function lockScroll() {
    document.body.style.overflow = 'hidden';
}

function unlockScroll() {
    document.body.style.overflow = '';
}

function openModal(dialog) {
    if (typeof dialog.showModal === 'function') {
        dialog.showModal();
    } else {
        dialog.setAttribute('open', '');
    }
    lockScroll();

    if (canAnimate()) {
        window.gsap.fromTo(dialog, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2 });
    }
}

// Маленькие окна (соц сети, блокнот, справка): кнопка с data-popup="id окна"
function initPopups() {
    document.querySelectorAll('[data-popup]').forEach((trigger) => {
        const dialog = document.querySelector(`#${trigger.dataset.popup}`);
        if (!dialog) {
            console.error(`Не найдено окно: ${trigger.dataset.popup}`);
            return;
        }

        trigger.addEventListener('click', () => openModal(dialog));

        // Закрытие по кнопке ✕ и по клику на затемнённый фон (клик попадает в сам <dialog>).
        // Esc закрывает <dialog> сам.
        dialog.addEventListener('click', (event) => {
            if (event.target === dialog || event.target.closest('[data-close]')) {
                dialog.close();
            }
        });
        dialog.addEventListener('close', unlockScroll);
    });
}

// ===== Отзывы =====

function getUserReviews() {
    const reviews = readStorage(REVIEWS_STORAGE_KEY, []);
    return Array.isArray(reviews) ? reviews : [];
}

function renderReview(review, isDeletable) {
    const author = escapeHtml(review.author);
    const deleteButton = isDeletable
        ? `<button class="review__delete" type="button" data-id="${escapeHtml(review.id)}"
                   aria-label="Удалить отзыв от ${author}"><span aria-hidden="true">✕</span></button>`
        : '';

    return `
        <article class="review">
            ${deleteButton}
            <h3 class="review__author"><span aria-hidden="true">👤</span> ${author}</h3>
            <p class="review__date">
                <span aria-hidden="true">📅</span>
                <time datetime="${escapeHtml(review.date)}">${escapeHtml(formatDate(review.date))}</time>
            </p>
            <p class="review__text"><span aria-hidden="true">💬</span> ${escapeHtml(review.text)}</p>
        </article>
    `;
}

function renderReviews(list) {
    const userReviews = getUserReviews();
    const html = [
        ...userReviews.map((review) => renderReview(review, true)),
        ...DEFAULT_REVIEWS.map((review) => renderReview(review, false))
    ].join('');

    list.innerHTML = html || '<p class="reviews__message">Пока нет отзывов. Будьте первым!</p>';
}

function initReviews() {
    const dialog = document.querySelector('#reviewsDialog');
    const list = document.querySelector('#reviewsList');
    const form = document.querySelector('#reviewForm');
    const status = document.querySelector('#formStatus');
    const openButton = document.querySelector('#openReviews');
    const closeButton = document.querySelector('#closeReviews');
    if (!dialog || !list || !form || !status || !openButton || !closeButton) return;

    const nameInput = form.querySelector('#reviewName');
    const messageInput = form.querySelector('#reviewMessage');

    const showStatus = (message, isError) => {
        status.textContent = '';
        status.classList.toggle('form__status--error', isError);
        // Пауза нужна, чтобы скринридер озвучил сообщение заново
        window.setTimeout(() => { status.textContent = message; }, 50);
    };

    const openDialog = () => {
        openModal(dialog);
        renderReviews(list);
    };

    const closeDialog = () => {
        if (typeof dialog.close === 'function') {
            dialog.close();
        } else {
            dialog.removeAttribute('open');
            unlockScroll();
        }
    };

    const addReview = (event) => {
        event.preventDefault();

        const author = nameInput.value.trim();
        const text = messageInput.value.trim();

        // Браузер уже проверил required/minlength, но строка из одних пробелов
        // такую проверку проходит, поэтому смотрим на значение после trim()
        if (author.length < 2) {
            showStatus('Имя должно содержать минимум 2 символа', true);
            nameInput.focus();
            return;
        }
        if (text.length < 5) {
            showStatus('Отзыв должен содержать минимум 5 символов', true);
            messageInput.focus();
            return;
        }

        const review = {
            id: String(Date.now()),
            author,
            text,
            date: new Date().toISOString().slice(0, 10)
        };
        const saved = writeStorage(REVIEWS_STORAGE_KEY, [review, ...getUserReviews()]);

        if (!saved) {
            showStatus('Не удалось сохранить отзыв: браузер запретил хранение данных', true);
            return;
        }

        form.reset();
        renderReviews(list);
        showStatus('Отзыв добавлен. Спасибо!', false);
    };

    const deleteReview = (id) => {
        if (!window.confirm('Удалить этот отзыв?')) return;

        writeStorage(REVIEWS_STORAGE_KEY, getUserReviews().filter((review) => review.id !== id));
        renderReviews(list);
        // Кнопка, на которой был фокус, исчезла, поэтому возвращаем фокус на список
        list.focus();
    };

    openButton.addEventListener('click', openDialog);
    closeButton.addEventListener('click', closeDialog);
    form.addEventListener('submit', addReview);

    // Делегирование: один обработчик на весь список вместо отдельного на каждую кнопку
    list.addEventListener('click', (event) => {
        const button = event.target.closest('.review__delete');
        if (button) deleteReview(button.dataset.id);
    });

    // Esc закрывает <dialog> сам, нам нужно только вернуть прокрутку страницы
    dialog.addEventListener('close', () => {
        unlockScroll();
        status.textContent = '';
    });
}

// ===== Панель задач =====

function initTaskbar() {
    const clock = document.querySelector('#clock');
    const startButton = document.querySelector('#startButton');

    if (clock) {
        const updateClock = () => {
            const now = new Date();
            const time = [now.getHours(), now.getMinutes()]
                .map((part) => String(part).padStart(2, '0'))
                .join(':');
            clock.textContent = time;
            clock.dateTime = time;
        };
        updateClock();
        window.setInterval(updateClock, 1000);
    }

    if (startButton) {
        startButton.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        });
    }
}

// ===== Запуск =====

initGallery();
initReviews();
initPopups();
initTaskbar();
initIntroAnimation();
initScrollReveal();
