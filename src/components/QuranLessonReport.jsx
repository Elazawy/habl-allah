import { splitReportLine } from '../lib/quranLessonReport.js';

export default function QuranLessonReport({ text }) {
  return (
    <div className="whitespace-pre-wrap [overflow-wrap:anywhere] text-base leading-loose text-[var(--t-text)]">
      {text.trim().split(/\r?\n/).map((line, index) => {
        const [label, body] = splitReportLine(line);
        if (!label && !body.trim()) return <div key={index} className="h-4" />;
        return (
          <div key={index} dir="auto">
            {label && <strong className="font-extrabold text-[var(--t-primary)]">{label}</strong>}
            {body}
          </div>
        );
      })}
    </div>
  );
}
