export interface SurveyObservation { period: string; value: number | null; }
export interface SocialData { source: string; example: boolean; unemployment: SurveyObservation[]; poverty: SurveyObservation[]; iloUnemployment?: SurveyObservation[]; }
export type SocialState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';

export function normalizeSurveys(items: SurveyObservation[]): SurveyObservation[] {
  const rows = new Map<string, SurveyObservation>();
  for (const row of items) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.period)) continue;
    rows.set(row.period, { period: row.period, value: typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null });
  }
  return [...rows.values()].sort((a, b) => a.period.localeCompare(b.period));
}
export function surveyLabel(period: string): string {
  const months = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${months[Number(period.slice(5, 7))]} ${period.slice(0, 4)}`;
}
export function parseSocialResponse(value: unknown): SocialData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['unemployment']) || !Array.isArray(data['poverty'])) return null;
  const parse = (items: unknown[]): SurveyObservation[] | null => {
    const result: SurveyObservation[] = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      if (typeof row['period'] !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row['period']) ||
          (row['value'] != null && (typeof row['value'] !== 'number' || !Number.isFinite(row['value'])))) return null;
      result.push({ period: row['period'], value: typeof row['value'] === 'number' ? row['value'] : null });
    }
    return normalizeSurveys(result);
  };
  const unemployment = parse(data['unemployment']); const poverty = parse(data['poverty']);
  const ilo = data['iloUnemployment'];
  if (ilo != null && !Array.isArray(ilo)) return null;
  const iloUnemployment: SurveyObservation[] = [];
  for (const item of (ilo ?? []) as unknown[]) {
    if (!item || typeof item !== 'object') return null;
    const row = item as Record<string, unknown>;
    if (typeof row['period'] !== 'string' || !/^\d{4}$/.test(row['period']) ||
        (row['value'] != null && (typeof row['value'] !== 'number' || !Number.isFinite(row['value'])))) return null;
    iloUnemployment.push({ period: row['period'], value: typeof row['value'] === 'number' ? row['value'] : null });
  }
  return unemployment && poverty ? { source: data['source'], example: false, unemployment, poverty, iloUnemployment } : null;
}
export function surveyValue(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : `${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}%`;
}
