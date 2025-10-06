
import { Grade, GradeInfo } from './types';

export const GRADE_POINTS: Record<Grade, number> = {
  [Grade.A]: 5,
  [Grade.B]: 4,
  [Grade.C]: 3,
  [Grade.D]: 2,
  [Grade.E]: 1,
  [Grade.F]: 0,
};

export const scoreToGrade = (score: number): GradeInfo => {
  if (score >= 70) return { grade: Grade.A, points: GRADE_POINTS.A };
  if (score >= 60) return { grade: Grade.B, points: GRADE_POINTS.B };
  if (score >= 50) return { grade: Grade.C, points: GRADE_POINTS.C };
  if (score >= 45) return { grade: Grade.D, points: GRADE_POINTS.D };
  if (score >= 40) return { grade: Grade.E, points: GRADE_POINTS.E };
  return { grade: Grade.F, points: GRADE_POINTS.F };
};
