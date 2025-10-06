
import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Student, Course, Settings } from '../types';
import db from '../services/db';
import { calculateGPA, calculateCGPA } from '../services/gradeService';

interface AppContextType {
  students: Student[];
  courses: Course[];
  settings: Settings;
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  updateStudent: (student: Student) => void;
  addStudent: (student: Omit<Student, 'id' | 'results' | 'cgpa'>) => void;
  deleteStudent: (studentId: string) => void;
  updateCourse: (course: Course) => void;
  addCourse: (course: Omit<Course, 'id'>) => void;
  deleteCourse: (courseId: string) => void;
  recalculateGrades: (studentId: string) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [settings, setSettings] = useState<Settings>(db.getSettings());

  useEffect(() => {
    setStudents(db.getStudents());
    setCourses(db.getCourses());
    setSettings(db.getSettings());
  }, []);

  useEffect(() => {
    db.saveStudents(students);
  }, [students]);

  useEffect(() => {
    db.saveCourses(courses);
  }, [courses]);

  useEffect(() => {
    db.saveSettings(settings);
  }, [settings]);

  const recalculateGrades = useCallback((studentId: string) => {
    setStudents(prevStudents => {
        const studentIndex = prevStudents.findIndex(s => s.id === studentId);
        if (studentIndex === -1) return prevStudents;
        
        const updatedStudent = { ...prevStudents[studentIndex] };
        
        updatedStudent.results = updatedStudent.results.map(res => ({
            ...res,
            gpa: calculateGPA(res.courses, courses),
        }));

        updatedStudent.cgpa = calculateCGPA(updatedStudent.results, courses);

        const newStudents = [...prevStudents];
        newStudents[studentIndex] = updatedStudent;
        return newStudents;
    });
  }, [courses]);

  const updateStudent = (student: Student) => {
    setStudents(prev => prev.map(s => (s.id === student.id ? student : s)));
    recalculateGrades(student.id);
  };

  const addStudent = (studentData: Omit<Student, 'id' | 'results' | 'cgpa'>) => {
    const newStudent: Student = {
        ...studentData,
        id: new Date().toISOString(),
        results: [],
        cgpa: 0,
    };
    setStudents(prev => [...prev, newStudent]);
  };
  
  const deleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
  };

  const updateCourse = (course: Course) => {
    setCourses(prev => prev.map(c => c.id === course.id ? course : c));
    students.forEach(student => recalculateGrades(student.id));
  };
  
  const addCourse = (courseData: Omit<Course, 'id'>) => {
    const newCourse: Course = {
      ...courseData,
      id: new Date().toISOString()
    };
    setCourses(prev => [...prev, newCourse]);
  };

  const deleteCourse = (courseId: string) => {
    setCourses(prev => prev.filter(c => c.id !== courseId));
    // Also remove this course from all student results
    setStudents(prevStudents => {
      return prevStudents.map(s => {
        const newResults = s.results.map(r => ({
          ...r,
          courses: r.courses.filter(sc => sc.courseId !== courseId)
        }));
        return { ...s, results: newResults };
      });
    });
    students.forEach(student => recalculateGrades(student.id));
  };

  return (
    <AppContext.Provider value={{ students, courses, settings, setStudents, setCourses, setSettings, updateStudent, addStudent, deleteStudent, updateCourse, addCourse, deleteCourse, recalculateGrades }}>
      {children}
    </AppContext.Provider>
  );
};
