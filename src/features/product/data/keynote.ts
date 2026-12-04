export type SockDriveModeId = 'daily' | 'sport' | 'endurance';
export type BikeDriveModeId = 'ground' | 'assist' | 'air';

export interface KeynoteMetric {
  label: string;
  value: number;
  unit: string;
  progress: number;
}

export interface KeynoteDriveMode<Id extends string = string> {
  id: Id;
  label: string;
  accent: string;
  metrics: KeynoteMetric[];
}

export interface KeynoteReleaseNote {
  version: string;
  note: string;
}

export const SOCK_DRIVE_MODES: KeynoteDriveMode<SockDriveModeId>[] = [
  {
    id: 'daily',
    label: 'Quotidien',
    accent: '#5bd0a5',
    metrics: [
      { label: 'Confort', value: 96, unit: '%', progress: 96 },
      { label: 'Résistance', value: 88, unit: '%', progress: 88 },
      { label: 'Usure', value: 12, unit: '%', progress: 12 },
      { label: 'Température', value: 29, unit: '°C', progress: 58 },
    ],
  },
  {
    id: 'sport',
    label: 'Sport',
    accent: '#168ed1',
    metrics: [
      { label: 'Confort', value: 91, unit: '%', progress: 91 },
      { label: 'Résistance', value: 95, unit: '%', progress: 95 },
      { label: 'Usure', value: 8, unit: '%', progress: 8 },
      { label: 'Température', value: 27, unit: '°C', progress: 54 },
    ],
  },
  {
    id: 'endurance',
    label: 'Endurance',
    accent: '#c794ff',
    metrics: [
      { label: 'Confort', value: 93, unit: '%', progress: 93 },
      { label: 'Résistance', value: 98, unit: '%', progress: 98 },
      { label: 'Usure', value: 4, unit: '%', progress: 4 },
      { label: 'Température', value: 26, unit: '°C', progress: 52 },
    ],
  },
];

export const BIKE_DRIVE_MODES: KeynoteDriveMode<BikeDriveModeId>[] = [
  {
    id: 'ground',
    label: 'Sol',
    accent: '#4ca8e6',
    metrics: [
      { label: 'Vitesse', value: 28, unit: 'km/h', progress: 28 },
      { label: 'Altitude', value: 120, unit: 'm', progress: 12 },
      { label: 'Batterie', value: 100, unit: '%', progress: 100 },
      { label: 'Autonomie', value: 120, unit: 'km', progress: 80 },
    ],
  },
  {
    id: 'assist',
    label: 'Assist',
    accent: '#8bdc92',
    metrics: [
      { label: 'Vitesse', value: 38, unit: 'km/h', progress: 38 },
      { label: 'Altitude', value: 420, unit: 'm', progress: 42 },
      { label: 'Batterie', value: 76, unit: '%', progress: 76 },
      { label: 'Autonomie', value: 180, unit: 'km', progress: 90 },
    ],
  },
  {
    id: 'air',
    label: 'Air',
    accent: '#4ca8e6',
    metrics: [
      { label: 'Vitesse', value: 64, unit: 'km/h', progress: 64 },
      { label: 'Altitude', value: 1200, unit: 'm', progress: 100 },
      { label: 'Batterie', value: 42, unit: '%', progress: 42 },
      { label: 'Autonomie', value: 68, unit: 'km', progress: 34 },
    ],
  },
];

export const SOCK_RELEASE_NOTES: KeynoteReleaseNote[] = [
  { version: 'v1.0', note: 'La bouclette accompagne les zones de contact.' },
  { version: 'v1.1', note: 'Le maintien s’ajuste au rythme de la journée.' },
  { version: 'v1.2', note: 'Repère les ampoules avant qu’elles ne se forment.' },
];

export const BIKE_RELEASE_NOTES: KeynoteReleaseNote[] = [
  { version: 'v1.0', note: 'Une géométrie gravel pensée pour quitter la route.' },
  { version: 'v2.0', note: 'Le mode Air prend son envol — comme un Tesla volant.' },
  { version: 'v2.1', note: 'Atterrissage doux, même sur les chemins de terre.' },
];

export const KEYNOTE_RESERVATIONS = {
  socks: 1842,
  bike: 327,
} as const;
