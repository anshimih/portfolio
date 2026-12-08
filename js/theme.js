'use strict';

// Тема сайта (светлая / тёмная). Файл подключён в <head> без defer,
// чтобы тема применялась до отрисовки страницы и не было мигания.

const THEME_STORAGE_KEY = 'portfolio-theme';
const THEMES = ['light', 'dark'];

function readSavedTheme() {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        return THEMES.includes(saved) ? saved : null;
    } catch (error) {
        // localStorage может быть недоступен (например, в приватном режиме)
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
        console.warn('Не удалось сохранить тему:', error);
    }
}

function getPreferredTheme() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return readSavedTheme() || (prefersDark ? 'dark' : 'light');
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    const toggle = document.querySelector('#themeToggle');
    if (toggle) {
        toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
}

function initThemeToggle() {
    const toggle = document.querySelector('#themeToggle');
    if (!toggle) return;

    applyTheme(document.documentElement.dataset.theme);

    toggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        saveTheme(nextTheme);
    });
}

// Этот класс показывает элементы с .js-only (без JavaScript они скрыты)
document.documentElement.classList.add('js');
applyTheme(getPreferredTheme());
document.addEventListener('DOMContentLoaded', initThemeToggle);
