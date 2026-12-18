-- Older reports keep their original fields and translations until edited.
alter table public.student_quran_lessons
  add column lesson_text text
  constraint student_quran_lessons_text_not_blank check (lesson_text ~ '[^[:space:]]');
