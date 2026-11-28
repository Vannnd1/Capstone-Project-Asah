import React, { useState } from 'react';
import {
    SlidersHorizontal,
    User,
    Shield,
    KeyRound,
    LogOut,
    Palette,
    Sparkles,
    CheckCircle,
    AlertCircle,
    Eye,
    EyeOff,
    Type,
    Focus,
    Target,
    ArrowRight,
    Bot,
    Bell,
    Clock,
    Flame,
    Download,
    RotateCcw,
    Trash2,
    X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import HeaderAvatar from '../components/HeaderAvatar';
import AvatarPickerModal from '../components/AvatarPickerModal';
import { exportLearningReport } from '../utils/exportProgress';
import { mockUser } from '../mockData';

const ToggleSwitch = ({ enabled, onToggle, label }) => (
    <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
            enabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
        }`}
    >
        <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
        />
    </button>
);

const Settings = ({ onLogout }) => {
    const { language, preferences, updatePreferences, t } = useApp();
    const { user, updateProfile, changePassword, deleteAccount } = useAuth();
    const { telemetry, skillMap, activityHistory, learningTarget, targetProgress, resetProgress } = useLearning();

    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    const [statusBanner, setStatusBanner] = useState({ type: '', text: '' });

    // Password change state
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPw, setCurrentPw] = useState('');
    const [newPw, setNewPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [showPwFields, setShowPwFields] = useState(false);
    const [pwSaving, setPwSaving] = useState(false);
    const [pwError, setPwError] = useState('');

    // Data & Privacy confirmation modals
    const [showResetModal, setShowResetModal] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const userName = user?.display_name || user?.username || localStorage.getItem('userName') || mockUser.display_name || 'Siswa';
    const userHandle = user?.username || 'learner';
    const userEmail = user?.email || localStorage.getItem('userEmail') || mockUser.email || 'user@example.com';
    const currentAvatar = user?.image_path || localStorage.getItem('userAvatarPath') || mockUser.image_path || '/avatars/characters/char-felix.svg';

    const showFeedback = (text, type = 'success') => {
        setStatusBanner({ type, text });
        setTimeout(() => {
            setStatusBanner((prev) => (prev.text === text ? { type: '', text: '' } : prev));
        }, 4000);
    };

    const handleSelectAvatar = async (path) => {
        try {
            await updateProfile({
                display_name: userName,
                email: userEmail,
                image_path: path,
            });
            localStorage.setItem('userAvatarPath', path);
            showFeedback(t('avatar_saved_msg'));
        } catch (err) {
            console.warn('Fallback update avatar di Settings:', err);
            localStorage.setItem('userAvatarPath', path);
            showFeedback(t('avatar_updated_msg'));
        }
    };

    const handlePrefChange = async (updates) => {
        await updatePreferences(updates);
        showFeedback(t('prefs_saved_msg'));
    };

    const handleToggleDailyReminder = async () => {
        const nextEnabled = !preferences.reminderEnabled;
        if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
            try {
                await Notification.requestPermission();
            } catch {
                // ignore if blocked/unsupported
            }
        }
        await handlePrefChange({ reminderEnabled: nextEnabled });
    };

    const handleChangePasswordSubmit = async (e) => {
        e.preventDefault();
        setPwError('');

        if (newPw.trim().length < 6) {
            setPwError(t('err_password_short'));
            return;
        }
        if (newPw.trim() !== confirmPw.trim()) {
            setPwError(t('err_password_mismatch'));
            return;
        }

        setPwSaving(true);
        try {
            await changePassword(currentPw.trim(), newPw.trim());
            setCurrentPw('');
            setNewPw('');
            setConfirmPw('');
            setShowPasswordForm(false);
            showFeedback(t('password_changed_msg'));
        } catch (err) {
            setPwError(err.message || t('err_save_failed'));
        } finally {
            setPwSaving(false);
        }
    };

    const handleExport = (format) => {
        exportLearningReport(format, {
            user,
            telemetry,
            skillMap,
            activityHistory,
            learningTarget,
        });
        showFeedback(t('export_success_msg'));
    };

    const handleConfirmResetProgress = async () => {
        setIsResetting(true);
        try {
            await resetProgress();
            setShowResetModal(false);
            showFeedback(t('reset_success_msg'));
        } catch (err) {
            showFeedback(err.message || t('err_save_failed'), 'error');
        } finally {
            setIsResetting(false);
        }
    };

    const handleConfirmDeleteAccount = async (e) => {
        e.preventDefault();
        setDeleteError('');
        setIsDeleting(true);
        try {
            await deleteAccount(deletePassword.trim());
            setShowDeleteModal(false);
            window.location.href = '/';
        } catch (err) {
            setDeleteError(err.message || t('err_save_failed'));
        } finally {
            setIsDeleting(false);
        }
    };

    const targetTitle = language === 'en'
        ? (targetProgress?.config?.title_en || 'Focused')
        : (targetProgress?.config?.title || 'Fokus');

    const notificationDenied =
        typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied';

    const fontOptions = [
        { key: 'small', label: t('font_small') },
        { key: 'normal', label: t('font_normal') },
        { key: 'large', label: t('font_large') },
    ];

    const aiToneOptions = [
        { key: 'supportive', title: t('ai_tone_supportive'), desc: t('ai_tone_supportive_desc') },
        { key: 'strict', title: t('ai_tone_strict'), desc: t('ai_tone_strict_desc') },
        { key: 'concise', title: t('ai_tone_concise'), desc: t('ai_tone_concise_desc') },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            <HeaderAvatar onLogout={onLogout}>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <SlidersHorizontal className="text-blue-600 dark:text-blue-400" />
                        {t('settings')}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">{t('settings_subtitle')}</p>
                </div>
            </HeaderAvatar>

            {/* Feedback Banner */}
            {statusBanner.text && (
                <div
                    className={`max-w-4xl px-4 py-3 rounded-xl border flex items-center gap-2.5 text-sm font-medium ${
                        statusBanner.type === 'error'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-800'
                            : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    }`}
                >
                    {statusBanner.type === 'error' ? (
                        <AlertCircle size={18} className="shrink-0" />
                    ) : (
                        <CheckCircle size={18} className="shrink-0" />
                    )}
                    <span>{statusBanner.text}</span>
                </div>
            )}

            <div className="max-w-4xl space-y-6">
                {/* 1. AKUN & KEAMANAN */}
                <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-4 sm:px-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 flex items-center justify-between gap-2">
                        <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <Shield size={18} className="text-blue-600 dark:text-blue-400" />
                            {t('profile_avatar_card')}
                        </h3>
                        <Link
                            to="/settings/profile"
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            {t('edit_full_profile')}
                            <ArrowRight size={13} />
                        </Link>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {/* Profil & Avatar */}
                        <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="relative group cursor-pointer shrink-0" onClick={() => setIsAvatarModalOpen(true)}>
                                    <img
                                        src={currentAvatar}
                                        alt="Avatar Profil"
                                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600 shadow-md transition-transform group-hover:scale-105"
                                        onError={(e) => {
                                            e.target.src = 'https://api.dicebear.com/7.x/bottts/svg?seed=fallback';
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Palette size={18} className="text-white" />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-bold text-gray-900 dark:text-white text-base">{userName}</p>
                                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                            @{userHandle}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{userEmail}</p>
                                    <span className="inline-flex items-center gap-1 mt-1 text-[11px] text-gray-400">
                                        <Sparkles size={11} className="text-amber-500" /> {t('avatar_click_hint')}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsAvatarModalOpen(true)}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition active:scale-95"
                                >
                                    <Palette size={14} /> {t('btn_choose_cartoon')}
                                </button>
                            </div>
                        </div>

                        {/* Ubah Kata Sandi */}
                        <div className="p-5 sm:px-6 space-y-4">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300">
                                        <KeyRound size={20} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white">{t('btn_change_password')}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{t('password_min_hint')}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPasswordForm((prev) => !prev);
                                        setPwError('');
                                    }}
                                    className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
                                    {showPasswordForm ? t('cancel') : t('btn_change_password')}
                                </button>
                            </div>

                            {showPasswordForm && (
                                <form
                                    onSubmit={handleChangePasswordSubmit}
                                    className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 space-y-3"
                                >
                                    {pwError && (
                                        <div className="p-2.5 rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                                            {pwError}
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                {t('current_password_label')}
                                            </label>
                                            <input
                                                type={showPwFields ? 'text' : 'password'}
                                                value={currentPw}
                                                onChange={(e) => setCurrentPw(e.target.value)}
                                                required
                                                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                {t('new_password_label')}
                                            </label>
                                            <input
                                                type={showPwFields ? 'text' : 'password'}
                                                value={newPw}
                                                onChange={(e) => setNewPw(e.target.value)}
                                                required
                                                minLength={6}
                                                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                                {t('confirm_password_label')}
                                            </label>
                                            <input
                                                type={showPwFields ? 'text' : 'password'}
                                                value={confirmPw}
                                                onChange={(e) => setConfirmPw(e.target.value)}
                                                required
                                                minLength={6}
                                                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setShowPwFields((prev) => !prev)}
                                            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                        >
                                            {showPwFields ? <EyeOff size={14} /> : <Eye size={14} />}
                                            <span>{showPwFields ? 'Hide' : 'Show'}</span>
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={pwSaving}
                                            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition disabled:opacity-60"
                                        >
                                            {pwSaving ? t('saving') : t('btn_save_password')}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Logout Cepat */}
                        <div className="p-5 sm:px-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                    <User size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('btn_logout_account')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{userEmail}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onLogout}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold transition"
                            >
                                <LogOut size={15} />
                                {t('logout')}
                            </button>
                        </div>
                    </div>
                </section>

                {/* 2. KENYAMANAN BACA & FOKUS */}
                <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-4 sm:px-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40">
                        <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <Type size={18} className="text-emerald-600 dark:text-emerald-400" />
                            {t('reading_accessibility_title')}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('reading_accessibility_desc')}</p>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {/* Ukuran Teks */}
                        <div className="p-5 sm:px-6 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300">
                                        <Type size={20} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white">{t('font_size_label')}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{t('font_size_desc')}</p>
                                    </div>
                                </div>
                                <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1 self-start sm:self-auto">
                                    {fontOptions.map((opt) => (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            onClick={() => handlePrefChange({ fontSize: opt.key })}
                                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                                preferences.fontSize === opt.key
                                                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-300 shadow-sm'
                                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300">
                                {t('font_preview_text')}
                            </div>
                        </div>

                        {/* Mode Fokus / Kurangi Animasi */}
                        <div className="p-5 sm:px-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-300">
                                    <Focus size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('reduced_motion_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('reduced_motion_desc')}</p>
                                </div>
                            </div>
                            <ToggleSwitch
                                enabled={preferences.reducedMotion}
                                onToggle={() => handlePrefChange({ reducedMotion: !preferences.reducedMotion })}
                                label={t('reduced_motion_label')}
                            />
                        </div>
                    </div>
                </section>

                {/* 3. PREFERENSI BELAJAR & AI COACH */}
                <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-4 sm:px-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40">
                        <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <Bot size={18} className="text-purple-600 dark:text-purple-400" />
                            {t('learning_ai_title')}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('learning_ai_desc')}</p>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {/* Ringkasan Target Aktif */}
                        <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-300">
                                    <Target size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('active_target_summary')}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                                            {targetTitle}
                                        </span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {t('modules_per_day', { count: targetProgress?.quota ?? 3 })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <Link
                                to="/target"
                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition self-start sm:self-auto"
                            >
                                <span>{t('manage_target_btn')}</span>
                                <ArrowRight size={14} />
                            </Link>
                        </div>

                        {/* Auto-Lanjut Modul */}
                        <div className="p-5 sm:px-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300">
                                    <ArrowRight size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('auto_next_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('auto_next_desc')}</p>
                                </div>
                            </div>
                            <ToggleSwitch
                                enabled={preferences.autoNextModule}
                                onToggle={() => handlePrefChange({ autoNextModule: !preferences.autoNextModule })}
                                label={t('auto_next_label')}
                            />
                        </div>

                        {/* Gaya Bahasa AI Coach */}
                        <div className="p-5 sm:px-6 space-y-3">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300">
                                    <Bot size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('ai_tone_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('ai_tone_desc')}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                                {aiToneOptions.map((tone) => {
                                    const active = preferences.aiTone === tone.key;
                                    return (
                                        <button
                                            key={tone.key}
                                            type="button"
                                            onClick={() => handlePrefChange({ aiTone: tone.key })}
                                            className={`p-3.5 rounded-xl border-2 text-left transition ${
                                                active
                                                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                            }`}
                                        >
                                            <p className={`text-sm font-bold ${active ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>
                                                {tone.title}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                                                {tone.desc}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. NOTIFIKASI & PENGINGAT BELAJAR */}
                <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-4 sm:px-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 flex items-center justify-between gap-2">
                        <div>
                            <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <Bell size={18} className="text-amber-600 dark:text-amber-400" />
                                {t('notifications_title')}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('notifications_desc')}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                window.dispatchEvent(new CustomEvent('trigger-study-reminder-test'));
                                showFeedback(t('reminder_test_sent'));
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900/60 transition shrink-0"
                        >
                            {t('btn_test_reminder')}
                        </button>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {/* Pengingat Harian */}
                        <div className="p-5 sm:px-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('notif_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('notif_desc')}</p>
                                </div>
                            </div>
                            <ToggleSwitch
                                enabled={preferences.reminderEnabled}
                                onToggle={handleToggleDailyReminder}
                                label={t('notif_label')}
                            />
                        </div>

                        {/* Jam Pengingat */}
                        <div className={`p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${!preferences.reminderEnabled ? 'opacity-50' : ''}`}>
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300">
                                    <Clock size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('reminder_time_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('reminder_time_desc')}</p>
                                </div>
                            </div>
                            <input
                                type="time"
                                value={preferences.reminderTime || '19:00'}
                                disabled={!preferences.reminderEnabled}
                                onChange={(e) => handlePrefChange({ reminderTime: e.target.value })}
                                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed self-start sm:self-auto"
                            />
                        </div>

                        {/* Pengingat Streak */}
                        <div className="p-5 sm:px-6 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-300">
                                    <Flame size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('streak_reminder_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('streak_reminder_desc')}</p>
                                </div>
                            </div>
                            <ToggleSwitch
                                enabled={preferences.streakReminder}
                                onToggle={() => handlePrefChange({ streakReminder: !preferences.streakReminder })}
                                label={t('streak_reminder_label')}
                            />
                        </div>

                        {notificationDenied && (
                            <div className="px-6 py-3 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300">
                                {t('reminder_permission_denied')}
                            </div>
                        )}
                    </div>
                </section>

                {/* 5. DATA & PRIVASI */}
                <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="p-4 sm:px-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40">
                        <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <Download size={18} className="text-sky-600 dark:text-sky-400" />
                            {t('data_privacy_title')}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('data_privacy_desc')}</p>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {/* Ekspor Data Belajar */}
                        <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300">
                                    <Download size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('export_progress_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('export_progress_desc')}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => handleExport('json')}
                                    className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
                                    {t('btn_export_json')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExport('csv')}
                                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition"
                                >
                                    {t('btn_export_csv')}
                                </button>
                            </div>
                        </div>

                        {/* Reset Progres */}
                        <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300">
                                    <RotateCcw size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{t('reset_progress_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('reset_progress_desc')}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowResetModal(true)}
                                className="px-4 py-2 rounded-lg text-xs font-semibold border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition self-start sm:self-auto"
                            >
                                {t('btn_reset_progress')}
                            </button>
                        </div>

                        {/* Hapus Akun */}
                        <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-red-50/40 dark:bg-red-950/10">
                            <div className="flex items-center gap-3.5">
                                <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300">
                                    <Trash2 size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-red-700 dark:text-red-400">{t('delete_account_label')}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{t('delete_account_desc')}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setDeletePassword('');
                                    setDeleteError('');
                                    setShowDeleteModal(true);
                                }}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition self-start sm:self-auto"
                            >
                                {t('btn_delete_account')}
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modal Pemilihan Avatar Kartun Bawaan */}
            <AvatarPickerModal
                isOpen={isAvatarModalOpen}
                onClose={() => setIsAvatarModalOpen(false)}
                currentAvatar={currentAvatar}
                onSelectAvatar={handleSelectAvatar}
            />

            {/* Modal Konfirmasi Reset Progres */}
            {showResetModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 max-w-md w-full p-6 shadow-xl space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300">
                                    <RotateCcw size={20} />
                                </div>
                                <h4 className="font-bold text-gray-900 dark:text-white">{t('reset_confirm_title')}</h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowResetModal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{t('reset_confirm_desc')}</p>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowResetModal(false)}
                                className="px-4 py-2 rounded-lg text-xs font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                {t('cancel')}
                            </button>
                            <button
                                type="button"
                                disabled={isResetting}
                                onClick={handleConfirmResetProgress}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-60"
                            >
                                {isResetting ? t('saving') : t('btn_confirm_reset')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus Akun */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleConfirmDeleteAccount}
                        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 max-w-md w-full p-6 shadow-xl space-y-4"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300">
                                    <Trash2 size={20} />
                                </div>
                                <h4 className="font-bold text-gray-900 dark:text-white">{t('delete_confirm_title')}</h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{t('delete_confirm_desc')}</p>
                        {deleteError && (
                            <div className="p-2.5 rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                                {deleteError}
                            </div>
                        )}
                        <input
                            type="password"
                            required
                            value={deletePassword}
                            onChange={(e) => setDeletePassword(e.target.value)}
                            placeholder={t('auth_password_label')}
                            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2 rounded-lg text-xs font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                {t('cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={isDeleting}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white disabled:opacity-60"
                            >
                                {isDeleting ? t('auth_loading') : t('btn_confirm_delete')}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Settings;
