import { useTranslation } from 'react-i18next';
import { LANGUAGE_LOCALE, useLanguage } from '../i18n';
import { ALL_LESSON_DATES, lessonRange } from '../lib/lessonPeriod.js';

export default function LessonPeriodFilter({ value, onChange, count, admin = false }) {
  const { language } = useLanguage();
  const lang = admin ? 'ar' : language;
  const { t } = useTranslation('student', { lng: lang, keyPrefix: 'lessons' });
  const { start, end, invalid } = lessonRange(value);
  const locale = LANGUAGE_LOCALE[lang];
  const inputClass = admin
    ? 'admin-input admin-select'
    : 'w-full min-h-11 rounded-xl border border-[var(--t-border)] bg-[var(--t-bg-card)] px-3 text-sm text-[var(--t-text)] dark:[color-scheme:dark] focus:outline-[var(--t-primary)]';
  const labelClass = admin ? 'admin-label' : 'text-xs font-bold text-[var(--t-text-muted)]';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex w-full flex-col gap-1 sm:w-auto">
        <span className={labelClass}>{t('createdPeriod')}</span>
        <select
          className={inputClass}
          value={value.period}
          onChange={event => onChange({ ...ALL_LESSON_DATES, period: event.target.value })}
        >
          {['all', 'week', 'month', 'custom'].map(period => (
            <option key={period} value={period}>{t('periods.' + period)}</option>
          ))}
        </select>
      </label>
      {value.period === 'custom' ? (
        <div className="flex flex-wrap gap-3 grow sm:grow-0">
          {['from', 'to'].map(field => (
            <label key={field} className="flex flex-col flex-1 gap-1 min-w-0 basis-36">
              <span className={labelClass}>{t('periods.' + field)}</span>
              <input
                type="date"
                className={admin ? 'admin-input' : inputClass}
                style={{ colorScheme: admin ? 'dark' : undefined }}
                value={value[field]}
                aria-invalid={invalid}
                onChange={event => onChange({ ...value, [field]: event.target.value })}
              />
            </label>
          ))}
        </div>
      ) : start && end && (
        <span className={labelClass}>
          {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
            .formatRange(new Date(start), new Date(Date.parse(end) - 1))}
        </span>
      )}
      {invalid ? (
        <p role="alert" className={admin ? 'admin-error-banner' : 'text-sm text-red-700 dark:text-red-300'}>
          {t('invalidPeriod')}
        </p>
      ) : count != null && (
        <output className={admin
          ? 'ms-auto rounded-full bg-[var(--admin-surface2)] px-3.5 py-1.5 text-sm font-bold text-[var(--admin-accent)]'
          : 'ms-auto rounded-full border border-[var(--t-border)] bg-[var(--t-primary-light)] px-3.5 py-1.5 text-sm font-bold text-[var(--t-primary)]'}
        >
          {t('lessonsCount', { total: count.toLocaleString(locale) })}
        </output>
      )}
    </div>
  );
}
