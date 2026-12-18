import i18n from 'i18next';
import { LANGUAGE_LOCALE } from '../i18n/config.js';
import { getLocalizedField } from '../i18n/content.js';
import { formatLessonAyahRef, resolveLessonLevel, resolveLessonSurah } from '../i18n/quranLessons.js';

export function getLessonText(lesson, language = 'ar') {
  if (!lesson) return '';
  if (lesson.lesson_text != null) return lesson.lesson_text;

  // Render old rows on demand so their translations remain available until
  // the admin replaces the content with a single plain-text report.
  const t = i18n.getFixedT(language, 'student', 'lessons');
  const formatNumber = new Intl.NumberFormat(LANGUAGE_LOCALE[language]).format;
  const field = (key) => getLocalizedField(lesson, key, language);
  const level = (key) => resolveLessonLevel(lesson[key], language, (id) => t('levels.' + id)).text;
  const surah = (prefix) => {
    const name = resolveLessonSurah(lesson, prefix + '_surah', language).text;
    const from = formatLessonAyahRef(lesson[prefix + '_from'], formatNumber);
    const to = formatLessonAyahRef(lesson[prefix + '_to'], formatNumber);
    if (!from && !to) return name;
    return t('surahRange', { surah: name, from: from || formatNumber(1), to: to || t('toEnd') });
  };
  const line = (key, value) => value && t(key) + ' ' + value;
  const section = (key, lines) => lines.some(Boolean) && [t(key), ...lines.filter(Boolean)].join('\n');

  return [
    field('hijri_date'),
    section('recitationTodayHeading', [
      line('currentLabel', surah('recitation_today')),
      line('memorizationLevelLabel', level('recitation_today_level')),
      line('pastReviewLabel', surah('recitation_past')),
      line('pastLevelLabel', level('recitation_past_level')),
    ]),
    section('readingAndTajweedHeading', [
      line('readingLabel', surah('reading')),
      line('readingLevelLabel', level('reading_level')),
      line('tajweedLabel', field('tajweed_lesson')),
    ]),
    line('interactionLabel', level('interaction_level')),
    line('teacherNotesLabel', field('general_notes')),
    section('homeworkHeading', [
      line('homeworkCurrentLabel', surah('homework_today')),
      line('homeworkPastLabel', surah('homework_past')),
    ]),
  ].filter(Boolean).join('\n\n');
}

// Handle WhatsApp-style labels and ordinary "Label: value" lines.
// Leave lists, verse references, hashtags and other free text untouched.
export function splitReportLine(raw) {
  const line = raw.replace(/\\([*#])/g, '$1').replace(/\\$/, '');
  const bold = line.match(/^(\s*(?:📌\s*)?)\*{1,2}([^*]+)\*{1,2}(.*)$/u);
  if (bold) return [bold[1] + bold[2], bold[3]];
  const label = line.match(/^[^:：]{1,40}[:：](?!\/\/)/u)?.[0];
  if (label && /\p{L}/u.test(label) && !/\p{N}:$/u.test(label)) {
    return [label, line.slice(label.length)];
  }
  if (line.startsWith('📌') && line.length <= 40) return [line, ''];
  return ['', line];
}
