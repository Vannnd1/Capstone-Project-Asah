import React, { useEffect, useState, useCallback } from 'react';
import { Bell, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';

const StudyReminderWatcher = () => {
    const { preferences, t } = useApp();
    const { user } = useAuth();
    const { targetProgress } = useLearning();
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);

    const triggerReminder = useCallback(
        (isTest = false) => {
            setVisible(true);

            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification(t('reminder_banner_title'), {
                        body: t('reminder_banner_body', {
                            done: targetProgress?.completedToday ?? 0,
                            quota: targetProgress?.quota ?? 3,
                        }),
                    });
                } catch {
                    // ignore environments restricting Notification constructor
                }
            }

            if (!isTest) {
                const todayKey = new Date().toISOString().slice(0, 10);
                localStorage.setItem(`reminder_shown_${user?.id || 'guest'}`, todayKey);
            }
        },
        [t, targetProgress?.completedToday, targetProgress?.quota, user?.id]
    );

    useEffect(() => {
        const handleTestEvent = () => triggerReminder(true);
        window.addEventListener('trigger-study-reminder-test', handleTestEvent);
        return () => window.removeEventListener('trigger-study-reminder-test', handleTestEvent);
    }, [triggerReminder]);

    useEffect(() => {
        if (!preferences?.reminderEnabled && !preferences?.streakReminder) return undefined;

        const checkSchedule = () => {
            if (targetProgress?.isAchieved) return;

            const todayKey = new Date().toISOString().slice(0, 10);
            const storageKey = `reminder_shown_${user?.id || 'guest'}`;
            if (localStorage.getItem(storageKey) === todayKey) return;

            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            const [hh, mm] = String(preferences.reminderTime || '19:00')
                .split(':')
                .map((v) => parseInt(v, 10));
            const scheduledMinutes = Number.isNaN(hh) || Number.isNaN(mm) ? 19 * 60 : hh * 60 + mm;

            const shouldDailyRemind = preferences.reminderEnabled && currentMinutes >= scheduledMinutes;
            const shouldStreakRemind = preferences.streakReminder && now.getHours() >= 20;

            if (shouldDailyRemind || shouldStreakRemind) {
                triggerReminder(false);
            }
        };

        checkSchedule();
        const interval = setInterval(checkSchedule, 30000);
        return () => clearInterval(interval);
    }, [
        preferences?.reminderEnabled,
        preferences?.reminderTime,
        preferences?.streakReminder,
        targetProgress?.isAchieved,
        user?.id,
        triggerReminder,
    ]);

    if (!visible) return null;

    return (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-800 rounded-2xl shadow-xl p-4 flex items-start gap-3 animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 shrink-0">
                <Bell size={20} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 dark:text-white">{t('reminder_banner_title')}</p>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                    {t('reminder_banner_body', {
                        done: targetProgress?.completedToday ?? 0,
                        quota: targetProgress?.quota ?? 3,
                    })}
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setVisible(false);
                        navigate('/courses');
                    }}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                    <span>{t('reminder_banner_cta')}</span>
                    <ArrowRight size={13} />
                </button>
            </div>
            <button
                type="button"
                onClick={() => setVisible(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                aria-label={t('close')}
            >
                <X size={16} />
            </button>
        </div>
    );
};

export default StudyReminderWatcher;
