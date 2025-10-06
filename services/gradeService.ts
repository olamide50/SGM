
import { Student, Course, SemesterResult, StudentCourse } from '../types';
import { scoreToGrade } from '../constants';

export const calculateGPA = (studentCourses: StudentCourse[], allCourses: Course[]): number => {
  let totalPoints = 0;
  let totalUnits = 0;

  studentCourses.forEach(sc => {
    const course = allCourses.find(c => c.id === sc.courseId);
    if (course) {
      const gradeInfo = scoreToGrade(sc.score);
      totalPoints += gradeInfo.points * course.units;
      totalUnits += course.units;
    }
  });

  if (totalUnits === 0) return 0;
  return parseFloat((totalPoints / totalUnits).toFixed(2));
};

export const calculateCGPA = (results: SemesterResult[], allCourses: Course[]): number => {
  let totalPoints = 0;
  let totalUnits = 0;

  results.forEach(result => {
    result.courses.forEach(sc => {
      const course = allCourses.find(c => c.id === sc.courseId);
      if (course) {
        const gradeInfo = scoreToGrade(sc.score);
        totalPoints += gradeInfo.points * course.units;
        totalUnits += course.units;
      }
    });
  });

  if (totalUnits === 0) return 0;
  return parseFloat((totalPoints / totalUnits).toFixed(2));
};

export const getStudentRemarks = (student: Student, allCourses: Course[]): { remark: string; failedCourses: number } => {
  if (!student.results.length) return { remark: 'N/A', failedCourses: 0 };

  const lastResult = student.results[student.results.length - 1];
  const failedCourses = lastResult.courses.filter(sc => {
    const gradeInfo = scoreToGrade(sc.score);
    return gradeInfo.grade === 'F';
  });

  if (failedCourses.length > 0) {
    return { remark: 'Carryover', failedCourses: failedCourses.length };
  }

  if (student.cgpa >= 1.0) {
    return { remark: 'Proceed', failedCourses: 0 };
  }

  return { remark: 'Repeat Semester', failedCourses: 0 };
};
