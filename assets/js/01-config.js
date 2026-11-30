'use strict';

/* App configuration, version constants, accent presets, developer credits, and bridge detection */

/* =====================================================================
 * КОНФИГУРАЦИЯ ПРИЛОЖЕНИЯ И КРЕДИТЫ РАЗРАБОТЧИКОВ
 * Вставьте сюда реальные имена, роли и ссылки на GitHub разработчиков.
 * ===================================================================== */
const APP_VERSION = 'v2.9.8';
const APP_BUILD = '02.09.08';
const DEV_SECRET_PASSWORD = 'данИИл';
const EASTER_EGG_PASSWORD = 'Данила';
const IVT_BONUS_PASSWORD = 'ИВТ-2612';
const DEV_TAP_THRESHOLD = 5;
const NOTE_VISIBLE_LIMIT = 5;
const NOTE_INLINE_EXPAND_MAX = 10;
const ACCENT_PRESETS = {
  purple: {
    name: 'Pulse',
    light: ['#7c3aed', 'rgba(124, 58, 237, 0.10)', 'rgba(124, 58, 237, 0.25)'],
    dark: ['#9d74ff', 'rgba(157, 116, 255, 0.18)', 'rgba(157, 116, 255, 0.38)']
  },
  blue: {
    name: 'Синий',
    light: ['#007aff', 'rgba(0, 122, 255, 0.11)', 'rgba(0, 122, 255, 0.28)'],
    dark: ['#3898ff', 'rgba(56, 152, 255, 0.18)', 'rgba(56, 152, 255, 0.38)']
  },
  emerald: {
    name: 'Изумруд',
    light: ['#059669', 'rgba(5, 150, 105, 0.11)', 'rgba(5, 150, 105, 0.28)'],
    dark: ['#34d399', 'rgba(52, 211, 153, 0.17)', 'rgba(52, 211, 153, 0.36)']
  },
  amber: {
    name: 'Янтарь',
    light: ['#d97706', 'rgba(217, 119, 6, 0.12)', 'rgba(217, 119, 6, 0.28)'],
    dark: ['#fbbf24', 'rgba(251, 191, 36, 0.16)', 'rgba(251, 191, 36, 0.36)']
  },
  mono: {
    name: 'Моно',
    light: ['#18181b', 'rgba(24, 24, 27, 0.09)', 'rgba(24, 24, 27, 0.24)'],
    dark: ['#e4e4e7', 'rgba(228, 228, 231, 0.14)', 'rgba(228, 228, 231, 0.32)']
  }
};
const PRIMARY_REPO_URL = 'https://github.com/Daniitl/bonch-autocheck';
const FALLBACK_REPO_URL = 'https://github.com/g1tm4estr0/bonch-autocheck';
const STAR_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 дней
const STAR_FIRST_DELAY_MS = 3 * 24 * 60 * 60 * 1000; // первый раз через 3 дня
const DEVELOPERS = [
  {
    name: 'Daniitl',
    initials: 'DL',
    role: 'Сделал изначальный бэкенд и выпустил первую версию приложения',
    extra: '',
    githubHandle: 'GitHub',
    githubUrl: 'https://github.com/Daniitl'
  },
  {
    name: 'g1tm4estr0',
    initials: 'GM',
    role: 'Доработал интерфейс, добавил дневник и сообщения',
    extra: 'Крутил большие диски',
    githubHandle: 'GitHub',
    githubUrl: 'https://github.com/g1tm4estr0'
  }
];

const HAS_BRIDGE = typeof window.AndroidBridge !== 'undefined';
const IS_IOS_BRIDGE = HAS_BRIDGE && !!window.AndroidBridge.__isIOS;
const STORAGE_KEY = 'pulse_autocheck_state_v6';
const TAB_ORDER = ['today', 'schedule', 'messages', 'diary', 'settings'];
const DAY_SHORTS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const WEEKDAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
