import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getReportDate, getReportStudentName } from '../_shared/quranLesson.js';

const BOT_SECRET = Deno.env.get('TELEGRAM_BOT_SECRET_TOKEN') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';

// Helper to send message back to Telegram
async function sendTelegramMessage(chatId: number, text: string) {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
      }),
    });
  } catch (e) {
    console.error('Error sending telegram message:', e);
  }
}

serve(async (req) => {
  // Webhook verification header (if set)
  if (BOT_SECRET && req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== BOT_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return new Response('Invalid body', { status: 400 });
  }

  const message = body?.message;
  const chatId = message?.chat?.id;
  const text = message?.text ?? '';

  if (!text || !chatId) {
    return new Response('ok');
  }

  // Only trigger on messages containing evaluation keywords
  if (!/تقييم (?:الأخ|الحافظ)|تسميع اليوم/.test(text)) {
    return new Response('ok');
  }

  try {
    const studentName = getReportStudentName(text);
    const lessonDate = getReportDate(text) ?? new Date().toISOString().slice(0, 10);
    if (!studentName) {
      await sendTelegramMessage(chatId, '❌ لم يتم العثور على اسم الطالب في الرسالة. تأكد من وجود سطر "تقييم الأخ: الاسم".');
      return new Response('ok');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    // Find student profile by name
    const { data: student, error: searchError } = await supabase
      .from('student_profiles')
      .select('id, full_name')
      .ilike('full_name', `%${studentName}%`)
      .maybeSingle();

    if (searchError) throw searchError;

    if (!student) {
      // Try again with word-by-word token matching
      const words = studentName.split(/\s+/).filter(w => w.length > 2);
      let query = supabase.from('student_profiles').select('id, full_name');
      if (words.length > 0) {
        query = query.ilike('full_name', `%${words[0]}%`);
      }
      const { data: altStudents } = await query.limit(5);

      const optionsList = altStudents && altStudents.length > 0
        ? '\nهل تقصد:\n' + altStudents.map(s => `• ${s.full_name}`).join('\n')
        : '';
      await sendTelegramMessage(chatId, `❌ لم يتم العثور على حساب طالب بالاسم "${studentName}" في النظام.${optionsList}`);
      return new Response('ok');
    }

    // Insert quran lesson
    const { error: insertError } = await supabase
      .from('student_quran_lessons')
      .insert([{
        student_id: student.id,
        lesson_date: lessonDate,
        lesson_text: text,
      }]);

    if (insertError) throw insertError;

    await sendTelegramMessage(
      chatId,
      `✅ تم بنجاح تسجيل تقرير درس القرآن الكريم للطالب: *${student.full_name}*\n📅 بتاريخ: ${lessonDate}`
    );

  } catch (err: any) {
    console.error('Error handling Telegram Webhook:', err);
    await sendTelegramMessage(chatId, `❌ خطأ في معالجة الطلب: ${err.message || err}`);
  }

  return new Response('ok');
});
