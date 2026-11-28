import React from 'react';
import { Globe, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Kontrol cepat Bahasa (ID/EN) dan Tema (Light/Dark) di sudut kiri bawah
 * Mendukung tampilan 'sidebar' (Navbar kiri bawah) dan 'floating' (LandingPage kiri bawah).
 */
const QuickAppearanceControls = ({ variant = 'sidebar' }) => {
    const { darkMode, toggleTheme, language, changeLanguage, t } = useApp();

    if (variant === 'floating') {
        return (
            <div
                className="fixed bottom-5 left-5 z-40 flex items-center gap-2 px-2.5 py-2 rounded-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-lg transition-colors"
                aria-label={t('quick_controls_label')}
            >
                {/* Language Switcher */}
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/80 rounded-xl p-0.5">
                    <Globe size={14} className="text-blue-600 dark:text-blue-400 ml-1.5 mr-0.5 shrink-0" />
                    {['id', 'en'].map((lang) => (
                        <button
                            key={lang}
                            type="button"
                            onClick={() => changeLanguage(lang)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition ${
                                language === lang
                                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-300 shadow-sm'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                            }`}
                        >
                            {lang}
                        </button>
                    ))}
                </div>

                <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />

                {/* Light / Dark Mode Toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    title={darkMode ? t('switch_to_light') : t('switch_to_dark')}
                    aria-label={darkMode ? t('switch_to_light') : t('switch_to_dark')}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-700/80 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                    {darkMode ? (
                        <>
                            <Moon size={15} className="text-indigo-400" />
                            <span className="hidden sm:inline">{t('theme_dark')}</span>
                        </>
                    ) : (
                        <>
                            <Sun size={15} className="text-amber-500" />
                            <span className="hidden sm:inline">{t('theme_light')}</span>
                        </>
                    )}
                </button>
            </div>
        );
    }

    return (
        <div
            className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-2.5 bg-gray-50/60 dark:bg-gray-900/60"
            aria-label={t('quick_controls_label')}
        >
            {/* Translate Toggle */}
            <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <Globe size={15} className="text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{t('lang_label')}</span>
                </div>
                <div className="flex items-center bg-gray-200/80 dark:bg-gray-800 rounded-lg p-0.5">
                    {['id', 'en'].map((lang) => (
                        <button
                            key={lang}
                            type="button"
                            onClick={() => changeLanguage(lang)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition ${
                                language === lang
                                    ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 shadow-sm'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                            }`}
                        >
                            {lang}
                        </button>
                    ))}
                </div>
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
                type="button"
                onClick={toggleTheme}
                aria-label={darkMode ? t('switch_to_light') : t('switch_to_dark')}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition text-xs font-semibold text-gray-700 dark:text-gray-200"
            >
                <span className="flex items-center gap-2">
                    {darkMode ? (
                        <Moon size={15} className="text-indigo-400" />
                    ) : (
                        <Sun size={15} className="text-amber-500" />
                    )}
                    <span>{darkMode ? t('theme_dark') : t('theme_light')}</span>
                </span>
                <span
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        darkMode ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                >
                    <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                            darkMode ? 'translate-x-4' : 'translate-x-1'
                        }`}
                    />
                </span>
            </button>
        </div>
    );
};

export default QuickAppearanceControls;
