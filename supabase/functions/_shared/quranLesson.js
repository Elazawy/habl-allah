// Read only the metadata needed to route and sort a report. Never split its content.
const months = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const aliases = { يونية: 'يونيو', جوان: 'يونيو', جويلية: 'يوليو', أوت: 'أغسطس' };

export function getReportDate(text) {
  const normalized = text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632));
  for (const [, day, name, year] of normalized.matchAll(/(?:^|📜)[ \t]*(\d{1,2})[ \t]+(\p{L}+)[ \t]+(\d{4})(?!\d)/gmu)) {
    const month = months.indexOf(aliases[name] ?? name) + 1;
    if (!month) continue;
    const iso = [year, String(month).padStart(2, '0'), day.padStart(2, '0')].join('-');
    const date = new Date(iso);
    if (Number.isFinite(date.getTime()) && date.toISOString().startsWith(iso)) return iso;
  }
  return null;
}

export function getReportStudentName(text) {
  const match = text.replace(/\\\*/g, '*').match(/تقييم[ \t]+(?:الأخ[تة]?|الحافظة?)[ \t*：:]+([^\n.]+)/u);
  return match?.[1].replace(/[*_~\\]/g, '').trim() || null;
}
