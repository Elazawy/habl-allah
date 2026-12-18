import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import QuranLessonReport from '../../components/QuranLessonReport';
import { useFormatters, useLanguage } from '../../i18n';
import { getLessonText } from '../../lib/quranLessonReport.js';

export default function QuranLessonCard({
  lesson,
  lessonNumber = null,
  evalDateLabelKey = 'lessons.evalDate',
  hoverable = false,
}) {
  const { t } = useTranslation('student');
  const { language } = useLanguage();
  const { formatDate, formatNumber } = useFormatters();

  return (
    <article
      className={`min-w-0 rounded-3xl border border-[var(--t-border)] bg-[var(--t-bg-card)] p-5 shadow-sm sm:p-7 ${
        hoverable ? 'transition-shadow hover:shadow-md' : ''
      }`}
    >
      <header className="mb-5 flex items-center gap-3 border-b border-[var(--t-border)] pb-4">
        <BookOpen size={22} aria-hidden="true" className="shrink-0 text-[var(--t-secondary)]" />
        <div className="flex-1">
          <h3 className="text-xs font-bold text-[var(--t-primary)]">{t(evalDateLabelKey)}</h3>
          <time dateTime={lesson.lesson_date} className="text-sm font-bold text-[var(--t-text)]">
            {formatDate(lesson.lesson_date, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC',
            })}
          </time>
          {lessonNumber !== null && lesson.created_at && (
            <div className="mt-1 text-xs text-[var(--t-text-muted)]">
              {t('lessons.createdOn')}{' '}
              <time dateTime={lesson.created_at}>{formatDate(lesson.created_at, { dateStyle: 'medium' })}</time>
            </div>
          )}
        </div>
        {lessonNumber !== null && (
          <span className="font-bold text-[var(--t-text-muted)]">#{formatNumber(lessonNumber)}</span>
        )}
      </header>
      <QuranLessonReport text={getLessonText(lesson, language)} />
    </article>
  );
}
