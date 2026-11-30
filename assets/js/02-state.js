'use strict';

/* Application state schema, localStorage persistence, runtime variables, and DOM helper */

// Каталог предметов загружается исключительно из AndroidBridge
let SUBJECT_CATALOG = [];

// Начальное состояние без каких-либо заглушек и демо-данных
const INITIAL_STATE = {
  onboardingSeen: false,
  devModeUnlocked: false,
  ivt2612Unlocked: false,
  accentPreset: 'purple',
  firstSeenAt: 0,
  starLastDismissedAt: 0,
  dismissedUpdateVersion: '',
  updateInfo: null,
  activeTab: 'today',
  themeMode: 'light',
  autoCheckEnabled: false,
  daemonStatus: '',
  scanningSemester: false,
  scanStatus: '',
  logs: [],
  autoDelay: 'random',
  checkInterval: '1',
  autoUpdateHours: '2',
  antiKick: true,
  autoTypes: { Лекция: true, Практика: true, Лаба: true },
  subjectRules: {},
  groupChoices: {},
  subgroupLabels: {},
  subgroupsPrompted: false,
  notesEnabled: true,
  deadlinesEnabled: true,
  dayNotes: {},
  subjectNotes: {},
  deadlines: [],
  showDoneDeadlines: false,
  ultraFlameColor: '',
  scheduleFilter: 'Все',
  activeGlobalDayIdx: 0,
  msgSubTab: 'personal',
  msgQuery: '',
  filesTeacherFilter: null,
  groupMessagesByDate: false,
  serverWarning: '',
  diarySubTab: 'performance',
  countExcusedAsAttended: false,
  account: {
    loggedIn: false,
    name: '',
    group: '',
    email: ''
  },
  todayClasses: [],
  semesterWeeks: {},
  messages: [],
  messageTeachers: [],
  groupFiles: [],
  diary: []
};

function safeParse(raw, fallback) {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function cloneObj(o) {
  return JSON.parse(JSON.stringify(o));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneObj(INITIAL_STATE);
    const parsed = JSON.parse(raw);
    const merged = Object.assign(cloneObj(INITIAL_STATE), parsed);
    if (!merged.subjectRules) merged.subjectRules = {};
    if (!merged.groupChoices || typeof merged.groupChoices !== 'object') merged.groupChoices = {};
    if (!merged.subgroupLabels || typeof merged.subgroupLabels !== 'object') merged.subgroupLabels = {};
    if (!merged.dayNotes || typeof merged.dayNotes !== 'object') merged.dayNotes = {};
    if (!merged.subjectNotes || typeof merged.subjectNotes !== 'object') merged.subjectNotes = {};
    if (!Array.isArray(merged.deadlines)) merged.deadlines = [];
    if (merged.diarySubTab === 'attendance' || merged.diarySubTab === 'grades') {
      merged.diarySubTab = 'performance';
    }
    if (!merged.firstSeenAt) merged.firstSeenAt = Date.now();
    merged.updateInfo = null;
    // Runtime backend data is never restored from localStorage
    merged.todayClasses = [];
    merged.semesterWeeks = {};
    merged.messages = [];
    merged.messageTeachers = [];
    merged.groupFiles = [];
    merged.diary = [];
    merged.logs = [];
    merged.account = { loggedIn: false, name: '', group: '', email: '' };
    return merged;
  } catch (e) {
    return cloneObj(INITIAL_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      onboardingSeen: !!state.onboardingSeen,
      devModeUnlocked: !!state.devModeUnlocked,
      ivt2612Unlocked: !!state.ivt2612Unlocked,
      accentPreset: state.accentPreset || 'purple',
      firstSeenAt: state.firstSeenAt || Date.now(),
      starLastDismissedAt: state.starLastDismissedAt || 0,
      dismissedUpdateVersion: state.dismissedUpdateVersion || '',
      activeTab: state.activeTab,
      themeMode: state.themeMode,
      scheduleFilter: state.scheduleFilter,
      msgSubTab: state.msgSubTab,
      groupMessagesByDate: !!state.groupMessagesByDate,
      diarySubTab: state.diarySubTab,
      notesEnabled: !!state.notesEnabled,
      deadlinesEnabled: !!state.deadlinesEnabled,
      deadlines: state.deadlines || [],
      ultraFlameColor: state.ultraFlameColor || '',
      countExcusedAsAttended: !!state.countExcusedAsAttended,
      autoDelay: state.autoDelay,
      checkInterval: state.checkInterval || '1',
      autoUpdateHours: state.autoUpdateHours || '2',
      antiKick: !!state.antiKick,
      subjectRules: state.subjectRules,
      groupChoices: state.groupChoices,
      subgroupLabels: state.subgroupLabels || {},
      subgroupsPrompted: !!state.subgroupsPrompted,
      dayNotes: state.dayNotes,
      subjectNotes: state.subjectNotes || {}
    }));
  } catch (e) {}
}

let state = loadState();
let toastTimer = null;
let checkingIds = new Set();
let expandedNoteDates = {};
let lastMtimes = { days: '', cat: -1, diary: -1, messages: -1, files: -1, profile: -1, teachers: -1, notes: -1, subjectNotes: -1, deadlines: -1 };
let rawSemesterDays = [];
let lessonOrderMap = {};
let currentWeekNum = 0;
let lastTodayStamp = '';
let versionTapCount = 0;
let versionTapTimer = null;
let programmaticScrollUntil = 0;
let loginAttempt = { pending: false, startedAt: 0, prevLogCount: 0, timeoutId: null };

const $ = (id) => document.getElementById(id);

const GITHUB_ICON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>';
