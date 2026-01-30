
import { Grade, ClassName, Period } from './types';

export const GRADES: Grade[] = [1, 2, 3, 4, 5];

export const CLASS_MAP: Record<Grade, ClassName[]> = {
  1: ['1A1', '1A2', '1A3'],
  2: ['2A1', '2A2', '2A3'],
  3: ['3A1', '3A2', '3A3'],
  4: ['4A1', '4A2', '4A3'],
  5: ['5A1', '5A2'],
};

export const PERIODS: Period[] = [
  'Giữa học kì I',
  'Cuối học kì I',
  'Giữa học kì II',
  'Cuối học kì II'
];

export const TOTAL_QUESTIONS = 20;
export const POINTS_PER_QUESTION = 0.5;
