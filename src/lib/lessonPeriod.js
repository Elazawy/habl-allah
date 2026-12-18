export const ALL_LESSON_DATES = { period: 'all', from: '', to: '' };

// Calendar dates use local midnights. A half-open range includes the full
// final day even across a daylight-saving change or submillisecond timestamps.
export function lessonRange({ period, from, to }, today = new Date()) {
  let start;
  let end;
  const year = today.getFullYear();
  const month = today.getMonth();

  if (period === 'week') {
    // The academy's week starts on Saturday.
    const saturday = today.getDate() - (today.getDay() + 1) % 7;
    start = new Date(year, month, saturday - 7);
    end = new Date(year, month, saturday);
  } else if (period === 'month') {
    start = new Date(year, month - 1, 1);
    end = new Date(year, month, 1);
  } else if (period === 'custom') {
    if (from) start = new Date(from + 'T00:00:00');
    if (to) {
      end = new Date(to + 'T00:00:00');
      end.setDate(end.getDate() + 1);
    }
  }

  return {
    start: start?.toISOString(),
    end: end?.toISOString(),
    invalid: Boolean(start && end && start >= end),
  };
}

export function filterLessons(lessons, { start, end }) {
  if (!start && !end) return lessons;
  const lower = start ? Date.parse(start) : -Infinity;
  const upper = end ? Date.parse(end) : Infinity;
  return lessons.filter(({ created_at }) => {
    const created = Date.parse(created_at);
    return created >= lower && created < upper;
  });
}
