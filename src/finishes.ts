export type FinishId = 'space-black' | 'silver' | 'starlight';

export interface Finish {
  id: FinishId;
  label: string;
  /** Body color applied to chassis, keyboard, stylus, buttons, camera island. */
  color: string;
  metalness: number;
  roughness: number;
  /** CSS gradient for the UI swatch. */
  swatch: string;
}

export const FINISHES: Finish[] = [
  {
    id: 'space-black',
    label: 'Space Black',
    color: '#17171a',
    metalness: 0.9,
    roughness: 0.42,
    swatch: 'linear-gradient(135deg, #2a2a2e 0%, #101013 60%, #1c1c20 100%)',
  },
  {
    id: 'silver',
    label: 'Silver',
    color: '#d6d8dc',
    metalness: 1,
    roughness: 0.24,
    swatch:
      'linear-gradient(135deg, #f2f4f6 0%, #c9ccd2 45%, #e8eaee 70%, #b9bcc2 100%)',
  },
  {
    id: 'starlight',
    label: 'Starlight',
    color: '#e9d9c2',
    metalness: 0.95,
    roughness: 0.34,
    swatch:
      'linear-gradient(135deg, #f4e7d4 0%, #e2c9a8 50%, #f0dfc8 75%, #d8bd9a 100%)',
  },
];

export const getFinish = (id: FinishId): Finish =>
  FINISHES.find((f) => f.id === id) ?? FINISHES[0];
