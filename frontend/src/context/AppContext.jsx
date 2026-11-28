import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import { translations } from '../data/translations';
import * as api from '../services/ApiService';

// Re-export translations
export { translations };

export const DEFAULT_PREFERENCES = {
    fontSize: 'normal', // 'small' | 'normal' | 'large'
    reducedMotion: false,
    autoNextModule: false,
    aiTone: 'supportive', // 'supportive' | 'strict' | 'concise'
    reminderEnabled: true,
    reminderTime: '19:00',
    streakReminder: true,
};

const PREFS_STORAGE_KEY = 'app_preferences';

const fromBackendPrefs = (raw = {}) => ({
    fontSize: ['small', 'normal', 'large'].includes(raw.font_size ?? raw.fontSize)
        ? (raw.font_size ?? raw.fontSize)
        : DEFAULT_PREFERENCES.fontSize,
    reducedMotion: Boolean(raw.reduced_motion ?? raw.reducedMotion ?? DEFAULT_PREFERENCES.reducedMotion),
    autoNextModule: Boolean(raw.auto_next_module ?? raw.autoNextModule ?? DEFAULT_PREFERENCES.autoNextModule),
    aiTone: ['supportive', 'strict', 'concise'].includes(raw.ai_tone ?? raw.aiTone)
        ? (raw.ai_tone ?? raw.aiTone)
        : DEFAULT_PREFERENCES.aiTone,
    reminderEnabled: Boolean(raw.reminder_enabled ?? raw.reminderEnabled ?? DEFAULT_PREFERENCES.reminderEnabled),
    reminderTime: raw.reminder_time ?? raw.reminderTime ?? DEFAULT_PREFERENCES.reminderTime,
    streakReminder: Boolean(raw.streak_reminder ?? raw.streakReminder ?? DEFAULT_PREFERENCES.streakReminder),
});

const toBackendPrefs = (prefs) => ({
    font_size: prefs.fontSize,
    reduced_motion: prefs.reducedMotion,
    auto_next_module: prefs.autoNextModule,
    ai_tone: prefs.aiTone,
    reminder_enabled: prefs.reminderEnabled,
    reminder_time: prefs.reminderTime,
    streak_reminder: prefs.streakReminder,
});

const readStoredPreferences = () => {
    try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (!raw) return DEFAULT_PREFERENCES;
        return fromBackendPrefs(JSON.parse(raw));
    } catch {
        return DEFAULT_PREFERENCES;
    }
};

// Buat Context
const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // --- LOGIKA DARK MODE ---
    const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const toggleTheme = () => setDarkMode((prev) => !prev);

    // --- LOGIKA BAHASA ---
    const [language, setLanguage] = useState(localStorage.getItem('lang') || 'id');

    const changeLanguage = (lang) => {
        setLanguage(lang);
        localStorage.setItem('lang', lang);
    };

    // --- LOGIKA PREFERENSI BELAJAR, AKSESIBILITAS & NOTIFIKASI ---
    const [preferences, setPreferences] = useState(readStoredPreferences);
    const preferencesRef = useRef(preferences);
    preferencesRef.current = preferences;

    useEffect(() => {
        try {
            localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
        } catch {
            // ignore storage errors
        }
        document.documentElement.classList.toggle('reduce-motion', Boolean(preferences.reducedMotion));
        document.documentElement.dataset.fontSize = preferences.fontSize || 'normal';
    }, [preferences]);

    const syncPreferencesFromBackend = useCallback((backendPrefs) => {
        if (!backendPrefs || typeof backendPrefs !== 'object') return;
        const normalized = fromBackendPrefs(backendPrefs);
        preferencesRef.current = normalized;
        setPreferences(normalized);
    }, []);

    const updatePreferences = useCallback(async (partialUpdates) => {
        const nextState = fromBackendPrefs({ ...preferencesRef.current, ...partialUpdates });
        preferencesRef.current = nextState;
        setPreferences(nextState);

        if (api.isAuthenticated()) {
            try {
                await api.updateUserPreferences(toBackendPrefs(nextState));
            } catch (err) {
                console.warn('Preferensi disimpan lokal (gagal sinkron ke server):', err);
            }
        }
        return nextState;
    }, []);

    // Fungsi penerjemah otomatis dengan dukungan interpolasi {param}
    const t = (key, params) => {
        let text = translations[language]?.[key] ?? translations['id']?.[key] ?? key;
        if (params && typeof text === 'string') {
            Object.entries(params).forEach(([k, v]) => {
                text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
            });
        }
        return text;
    };

    return (
        <AppContext.Provider
            value={{
                darkMode,
                toggleTheme,
                language,
                changeLanguage,
                preferences,
                updatePreferences,
                syncPreferencesFromBackend,
                t,
                translations,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

// Hook biar gampang dipanggil
export const useApp = () => useContext(AppContext);
