import { getAllJourneysWithProgress } from '../services/courseProgressService';

const triggerDownload = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/**
 * Ekspor laporan progres belajar akun ke format JSON atau CSV
 */
export const exportLearningReport = (format, { user, telemetry, skillMap, activityHistory, learningTarget }) => {
    const courses = getAllJourneysWithProgress();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const username = user?.username || 'learner';

    if (format === 'csv') {
        const lines = [
            ['Section', 'Item', 'Detail', 'Progress / Value'].map(escapeCsv).join(','),
            ['Profile', user?.display_name || username, user?.email || '', `Target: ${learningTarget}`].map(escapeCsv).join(','),
            ['Telemetry', telemetry?.learning_style || 'unknown', `Engagement: ${telemetry?.user_metrics?.engagement_score ?? 0}`, `Completed Modules: ${telemetry?.user_metrics?.completed_modules ?? 0}`].map(escapeCsv).join(','),
        ];

        courses.forEach((course) => {
            lines.push(
                [
                    'Course',
                    course.name,
                    course.category,
                    `${course.completed_modules}/${course.total_modules} (${course.progress}%)`,
                ]
                    .map(escapeCsv)
                    .join(',')
            );
        });

        if (Array.isArray(skillMap?.skills)) {
            skillMap.skills.forEach((skill) => {
                lines.push(
                    ['Skill', skill.subject, skill.course_name, `${skill.score}/${skill.full_mark}`]
                        .map(escapeCsv)
                        .join(',')
                );
            });
        }

        triggerDownload(lines.join('\n'), `learning-progress-${username}-${dateStamp}.csv`, 'text/csv;charset=utf-8;');
        return;
    }

    const payload = {
        exported_at: new Date().toISOString(),
        account: {
            username: user?.username,
            display_name: user?.display_name,
            email: user?.email,
            learning_target: learningTarget,
        },
        telemetry,
        skill_map: skillMap,
        courses: courses.map((c) => ({
            id: c.id,
            name: c.name,
            category: c.category,
            completed_modules: c.completed_modules,
            total_modules: c.total_modules,
            progress_pct: c.progress,
            status: c.status,
        })),
        recent_activities: Array.isArray(activityHistory) ? activityHistory.slice(0, 100) : [],
    };

    triggerDownload(
        JSON.stringify(payload, null, 2),
        `learning-progress-${username}-${dateStamp}.json`,
        'application/json'
    );
};
