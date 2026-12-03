import { SocialData } from './sosial.model';

export const socialPreview: SocialData = {
  source: 'Data contoh W08 untuk pengembangan', example: true,
  iloUnemployment: [{ period: '2024', value: 5.4 }, { period: '2025', value: 5.2 }, { period: '2026', value: 5.0 }],
  unemployment: [
    { period: '2023-03', value: 5.8 }, { period: '2023-09', value: 5.7 }, { period: '2024-03', value: 5.6 }, { period: '2024-09', value: 5.5 },
    { period: '2025-03', value: 5.4 }, { period: '2025-09', value: 5.3 }, { period: '2026-03', value: 5.2 }, { period: '2026-09', value: 5.1 },
  ],
  poverty: [
    { period: '2023-03', value: 9.7 }, { period: '2023-09', value: 9.6 }, { period: '2024-03', value: 9.5 }, { period: '2024-09', value: 9.4 },
    { period: '2025-03', value: 9.3 }, { period: '2025-09', value: 9.2 }, { period: '2026-03', value: 9.1 }, { period: '2026-09', value: 9.0 },
  ],
};
