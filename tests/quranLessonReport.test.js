import test from 'node:test';
import assert from 'node:assert/strict';
import i18n from 'i18next';
import ar from '../src/locales/ar/student.json' with { type: 'json' };
import en from '../src/locales/en/student.json' with { type: 'json' };
import { getLessonText, splitReportLine } from '../src/lib/quranLessonReport.js';
import { getReportDate, getReportStudentName } from '../supabase/functions/_shared/quranLesson.js';

await i18n.init({
  lng: 'ar',
  resources: { ar: { student: ar }, en: { student: en } },
  interpolation: { escapeValue: false },
});

const report = `*تقييم الحافظ:* محمد أحمد.
📌 *التاريخ:*
📜 ٧ رجــــب ١٤٤٨ ه‍
📜 ١٦ ديسمبر ٢٠٢٦ م

📌 *تسميع اليوم:*
🔸 ص من ١ إلى ٧٥
🔸 الصف، الجمعة.

📌 *مستوى الحفظ:* ممتاز.
📌 *مستوى القراءة:* جيد جداً.
📌 *ملاحظات عامة:*
🌸 بارك الله فيك 🌸

📌 *التفاعل:* ممتاز.
📌 *الواجبات:*
🔸 ص من ١ ل ١٩
🔸 المنافقون.

#إدمان_العصر`;

test('a single report overrides old fields in every language and keeps every surah and homework line', () => {
  const lesson = { lesson_text: report, recitation_today_surah: 'الملك', general_notes_en: 'Old' };
  for (const lang of ['ar', 'en', 'tr']) {
    assert.equal(getLessonText(lesson, lang), report);
  }
  const display = report.split('\n').map(line => splitReportLine(line).join('')).join('\n');
  assert.equal(display, report.replaceAll('*', ''));
  assert.deepEqual(splitReportLine('📌 *مستوى الحفظ:* ممتاز.'), ['📌 مستوى الحفظ:', ' ممتاز.']);
  assert.deepEqual(splitReportLine('Review: Al-Mulk'), ['Review:', ' Al-Mulk']);
  assert.deepEqual(splitReportLine('https://example.com'), ['', 'https://example.com']);
  assert.deepEqual(splitReportLine('ص ١:٧٥'), ['', 'ص ١:٧٥']);
});

test('report metadata recognizes the example and ignores missing or invalid dates', () => {
  assert.equal(getReportStudentName(report), 'محمد أحمد');
  assert.equal(getReportStudentName('تقييم الأخ: أحمد.'), 'أحمد');
  assert.equal(getReportStudentName('تقييم الحافظة: مريم.'), 'مريم');
  assert.equal(getReportStudentName('📌 تسميع اليوم'), null);
  assert.equal(getReportDate(report), '2026-12-16');
  assert.equal(getReportDate('📜 29 فبراير 2024'), '2024-02-29');
  assert.equal(getReportDate('📜 ٢٩ فبراير ٢٠٢٦ م'), null);
  assert.equal(getReportDate('📜 ٧ رجب ١٤٤٨ هـ'), null);
  assert.equal(getReportDate('🔸 ص من ١ إلى ٧٥'), null);
});

test('older lessons open as localized text with ranges, assessments, notes and homework', () => {
  const lesson = {
    lesson_text: null,
    hijri_date: '٧ رجب',
    recitation_today_surah: 'الملك',
    recitation_today_from: '١',
    recitation_today_to: '١٥',
    recitation_today_level: 'ممتاز',
    recitation_past_surah: 'الصف',
    reading_surah: 'القلم',
    tajweed_lesson: 'المد',
    general_notes: 'أحسنت',
    general_notes_en: 'Well done',
    homework_today_surah: 'الجمعة',
    homework_past_surah: 'المنافقون',
  };
  const text = getLessonText(lesson);
  for (const [key, value] of Object.entries(lesson)) {
    if (value && !key.endsWith('_en')) assert.ok(text.includes(value), key);
  }
  assert.match(text, /الجمعة.*\n.*المنافقون/);
  const translation = getLessonText(lesson, 'en');
  assert.match(translation, /Al-Mulk.*1.*15/);
  assert.match(translation, /Excellent/);
  assert.match(translation, /Well done/);
  assert.equal(getLessonText(null), '');
});
