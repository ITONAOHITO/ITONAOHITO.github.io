export type YearMonth = { year: number; month: number };

/** 開始月と終了月を両方含めた月数（例：2026年9月〜2026年11月 → 3） */
export function monthsInclusive(start: YearMonth, end: YearMonth): number {
  return (end.year - start.year) * 12 + (end.month - start.month) + 1;
}

/** 月数を「2年2ヶ月」の形にする */
export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest}ヶ月`;
  if (rest === 0) return `${years}年`;
  return `${years}年${rest}ヶ月`;
}

export function formatYearMonth({ year, month }: YearMonth): string {
  return `${year}年${month}月`;
}

export function formatPeriod(start: YearMonth, end: YearMonth): string {
  return `${formatYearMonth(start)} – ${formatYearMonth(end)}`;
}

export function compareYearMonth(a: YearMonth, b: YearMonth): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}
