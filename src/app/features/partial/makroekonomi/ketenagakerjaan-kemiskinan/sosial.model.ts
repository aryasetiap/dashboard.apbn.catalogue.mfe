export interface SurveyObservation { period: string; value: number | null; }
export interface SocialData { source: string; example: boolean; unemployment: SurveyObservation[]; poverty: SurveyObservation[]; iloUnemployment?: SurveyObservation[]; }
export type SocialState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';

export function normalizeSurveys(items: SurveyObservation[]): SurveyObservation[] {
  const sorted = items.filter(row => /^\d{4}-S[12]$/.test(row.period)).map(row => ({ period: row.period, value: typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null })).sort((a, b) => a.period.localeCompare(b.period));
  const result: SurveyObservation[] = [];
  for (const row of sorted) {
    const previous = result.at(-1);
    if (previous?.period === row.period) { result[result.length - 1] = row; continue; }
    if (previous) {
      const start = Number(previous.period.slice(0, 4)) * 2 + Number(previous.period.slice(-1)) - 1;
      const end = Number(row.period.slice(0, 4)) * 2 + Number(row.period.slice(-1)) - 1;
      for (let i = start + 1; i < end && end - start <= 200; i++) result.push({ period: `${Math.floor(i / 2)}-S${i % 2 + 1}`, value: null });
    }
    result.push(row);
  }
  return result;
}
export function surveyLabel(period: string): string { return `Semester ${period.slice(-1)} ${period.slice(0, 4)}`; }
export function surveyValue(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : `${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}%`;
}
