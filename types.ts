export interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  isCompulsory: boolean;
}

export interface StudentCourse {
  courseId: string;
  score: number;
}

export interface SemesterResult {
  session: string;
  semester: 'First' | 'Second';
  courses: StudentCourse[];
  gpa: number;
}

export interface Student {
  id: string;
  name: string;
  matricNo: string;
  department: string;
  sessionRegistered: string;
  results: SemesterResult[];
  cgpa: number;
}

export interface Settings {
  deanPgSchool: string;
  viceChancellor: string;
  deanOfCollege: string;
  headOfDepartment: string;
  institutionLogo?: string; // base64 string
  isLoginEnabled: boolean;
  offlinePin?: string;
}

export interface User {
  name: string;
  email: string;
  picture?: string;
}

export enum Grade {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
}

export interface GradeInfo {
  grade: Grade;
  points: number;
}