import { MonetaryObservation } from '../moneter-kurs/moneter-kurs.model';

export interface StabilitySeries {
  id: string; label: string; unit: string; frequency: string; scope: string; source: string;
  observations: MonetaryObservation[];
}
export interface StabilityData { example: boolean; series: StabilitySeries[]; }
export type StabilityState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';
