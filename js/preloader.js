(() => {
    'use strict';

    const loader = document.getElementById('pageLoader');
    if (!loader) {
        document.documentElement.classList.remove('site-loading');
        return;
    }

    const progress = document.getElementById('loaderProgress');
    const percent = document.getElementById('loaderPercent');
    const status = document.getElementById('loaderStatus');
    const startedAt = performance.now();
    let currentProgress = 0;

    const stages = [
        [18, 'Запускаем интерфейс'],
        [42, 'Загружаем каталог моделей'],
        [68, 'Подготавливаем изображения'],
        [88, 'Почти готово']
    ];

    function setProgress(value, message) {
        currentProgress = Math.max(currentProgress, Math.min(100, value));
        if (progress) progress.style.width = `${currentProgress}%`;
        if (percent) percent.textContent = `${Math.round(currentProgress)}%`;
        if (message && status) status.textContent = message;
    }

    function withTimeout(promise, ms, fallback) {
        return Promise.race([
            Promise.resolve(promise).catch(() => fallback),
            new Promise(resolve => window.setTimeout(() => resolve(fallback), ms))
        ]);
    }

    function waitForLoad() {
        if (document.readyState === 'complete') return Promise.resolve();
        return new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    }

    async function waitForCatalog() {
        const deadline = performance.now() + 6500;
        while (performance.now() < deadline) {
            const grid = document.getElementById('trainsGrid');
            if (grid && grid.children.length > 0) return true;
            await new Promise(resolve => window.setTimeout(resolve, 120));
        }
        return false;
    }

    async function decodeImages() {
        const images = [...document.images].filter(image => image.currentSrc || image.src);
        await withTimeout(Promise.allSettled(images.map(image => {
            if (image.complete && image.naturalWidth > 0) return Promise.resolve();
            if (typeof image.decode === 'function') return image.decode();
            return new Promise(resolve => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
            });
        })), 3200, null);
    }

    async function finish() {
        setProgress(8, 'Подготавливаем железнодорожную коллекцию');
        await withTimeout(waitForLoad(), 7000, null);
        setProgress(stages[0][0], stages[0][1]);

        await withTimeout(waitForCatalog(), 6800, false);
        setProgress(stages[1][0], stages[1][1]);

        if (document.fonts && document.fonts.ready) {
            await withTimeout(document.fonts.ready, 1800, null);
        }
        setProgress(stages[2][0], stages[2][1]);

        await decodeImages();
        setProgress(stages[3][0], stages[3][1]);

        const minimumDisplay = 1050;
        const remaining = minimumDisplay - (performance.now() - startedAt);
        if (remaining > 0) await new Promise(resolve => window.setTimeout(resolve, remaining));

        setProgress(100, 'Готово');
        document.documentElement.classList.add('site-loaded');
        document.documentElement.classList.remove('site-loading');
        window.setTimeout(() => loader.remove(), 650);
    }

    // A final failsafe guarantees that a broken image or slow font cannot trap the visitor.
    const failsafe = window.setTimeout(() => {
        setProgress(100, 'Готово');
        document.documentElement.classList.add('site-loaded');
        document.documentElement.classList.remove('site-loading');
        window.setTimeout(() => loader.remove(), 650);
    }, 10500);

    finish().catch(() => {
        setProgress(100, 'Готово');
        document.documentElement.classList.add('site-loaded');
        document.documentElement.classList.remove('site-loading');
        window.setTimeout(() => loader.remove(), 650);
    }).finally(() => window.clearTimeout(failsafe));
})();
