import { useState } from 'react';
import { Eye, Loader, Pencil, X } from 'lucide-react';
import { addQuranLesson, updateQuranLesson } from '../../services/quranLessonsService';
import { getReportDate } from '../../../supabase/functions/_shared/quranLesson.js';
import { getLessonText } from '../../lib/quranLessonReport.js';
import QuranLessonReport from '../../components/QuranLessonReport';

const PREFERRED_LANGUAGE_LABELS = {
  ar: 'العربية',
  en: 'الإنجليزية (English)',
  tr: 'التركية (Türkçe)',
};

export default function QuranLessonFormModal({
  lesson,
  studentId,
  studentName,
  studentPreferredLanguage,
  onClose,
  onSaved,
}) {
  const [chosenDate, setChosenDate] = useState(lesson?.lesson_date);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [initialText] = useState(() => getLessonText(lesson, studentPreferredLanguage || 'ar'));
  const [text, setText] = useState(initialText);
  const lessonDate = chosenDate ?? getReportDate(text) ?? today;
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isEdit = Boolean(lesson);
  const isLegacy = isEdit && lesson.lesson_text == null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim()) {
      setError('اكتب تقرير الدرس أو الصقه قبل الحفظ.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const payload = { lesson_date: lessonDate };
      // A date correction alone should preserve the old report's translations.
      if (!isLegacy || text !== initialText) payload.lesson_text = text;

      let saved;
      if (isEdit) {
        saved = await updateQuranLesson(lesson.id, payload);
      } else {
        saved = await addQuranLesson(studentId, payload);
      }

      onSaved(saved);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message ?? 'حدث خطأ أثناء حفظ الدرس.');
    } finally {
      setSaving(false);
    }
  };

  const preferredLangLabel = studentPreferredLanguage
    ? (PREFERRED_LANGUAGE_LABELS[studentPreferredLanguage] ?? PREFERRED_LANGUAGE_LABELS.ar)
    : null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'تعديل درس القرآن' : 'إضافة درس قرآن جديد'}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="admin-modal admin-modal--wide">
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {isEdit
              ? 'تعديل تقرير درس القرآن'
              : studentName
                ? `إضافة حصة قرآن جديدة للطالب: ${studentName}`
                : 'إضافة تقرير درس قرآن جديد'}
          </h2>
          <button
            id="admin-modal-close-btn"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="إغلاق"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-body" id="quran-lesson-form">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="admin-field-group">
              <label htmlFor="lesson-date" className="admin-label">تاريخ الدرس</label>
              <input
                id="lesson-date"
                type="date"
                style={{ colorScheme: 'dark' }}
                required
                className="admin-input"
                value={lessonDate}
                onChange={(event) => setChosenDate(event.target.value)}
              />
            </div>
            {preferredLangLabel && (
              <p className="admin-field-hint">
                اللغة المفضلة للطالب: <strong>{preferredLangLabel}</strong>
              </p>
            )}
          </div>

          <div className="admin-field-group">
            <div className="flex items-center justify-between gap-2">
              {preview ? (
                <span className="admin-label">معاينة نص الدرس</span>
              ) : (
                <label htmlFor="lesson-text" className="admin-label">نص الدرس</label>
              )}
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                disabled={!text.trim()}
                onClick={() => setPreview(!preview)}
              >
                {preview ? <Pencil size={15} /> : <Eye size={15} />}
                {preview ? 'تعديل النص' : 'معاينة للطالب'}
              </button>
            </div>
            {preview ? (
              <div className="rounded-xl bg-[var(--t-bg-card)] p-5">
                <QuranLessonReport text={text} />
              </div>
            ) : (
              <textarea
                id="lesson-text"
                className="admin-input admin-textarea"
                style={{ lineHeight: 2, fontSize: '1rem' }}
                rows={8}
                dir="auto"
                aria-describedby="lesson-text-hint"
                required
                placeholder={'📌 *تسميع اليوم:*\n🔸 ص من ١ إلى ٧٥\n🔸 الصف، الجمعة.\n\n📌 *الواجبات:*\n🔸 ص من ١ ل ١٩\n🔸 المنافقون.'}
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setError('');
                }}
              />
            )}
            <p id="lesson-text-hint" className="admin-field-hint">
              {isLegacy
                ? 'عند تعديل النص، سيظهر التقرير الجديد بهذه اللغة فقط.'
                : 'الصق التقرير كاملًا كما كتبته. ستظهر الأسطر والفقرات للطالب بالترتيب نفسه.'}
            </p>
          </div>

          {error && (
            <div className="admin-error-banner" role="alert">
              ⚠️ {error}
            </div>
          )}

          <div className="admin-modal-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={onClose}
              disabled={saving}
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn--primary"
              disabled={saving}
            >
              {saving ? <Loader size={16} className="admin-spin" /> : null}
              {saving ? 'جارٍ الحفظ…' : (isEdit ? 'حفظ التعديلات' : 'إضافة الدرس')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
