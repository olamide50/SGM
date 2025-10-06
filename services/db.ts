import { Student, Course, Settings } from '../types';

const STUDENTS_KEY = 'sgm_students';
const COURSES_KEY = 'sgm_courses';
const SETTINGS_KEY = 'sgm_settings';

const db = {
  // Students
  getStudents: (): Student[] => {
    const data = localStorage.getItem(STUDENTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveStudents: (students: Student[]) => {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  },

  // Courses
  getCourses: (): Course[] => {
    const data = localStorage.getItem(COURSES_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveCourses: (courses: Course[]) => {
    localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
  },

  // Settings
  getSettings: (): Settings => {
    const data = localStorage.getItem(SETTINGS_KEY);
    
    const defaultSettings: Settings = {
      deanPgSchool: 'Prof. John Doe, PG School',
      viceChancellor: 'Prof. Emeritus Alan Poe',
      deanOfCollege: 'Dr. Emily White',
      headOfDepartment: 'Dr. Peter Pan',
      isLoginEnabled: false,
      offlinePin: '',
    };

    if (!data) {
      return defaultSettings;
    }

    const savedSettings = JSON.parse(data);

    // Migration from old structure
    if (savedSettings.dean || savedSettings.pgSchool) {
      savedSettings.deanPgSchool = [savedSettings.dean, savedSettings.pgSchool].filter(Boolean).join(', ');
      delete savedSettings.dean;
      delete savedSettings.pgSchool;
    }

    return { ...defaultSettings, ...savedSettings };
  },
  saveSettings: (settings: Settings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },
  
  // Backup & Restore
  backupData: () => {
    const data = {
      students: db.getStudents(),
      courses: db.getCourses(),
      settings: db.getSettings(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sgm_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  restoreData: (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.students && data.courses && data.settings) {
            db.saveStudents(data.students);
            db.saveCourses(data.courses);
            db.saveSettings(data.settings);
            resolve();
          } else {
            reject(new Error('Invalid backup file format.'));
          }
        } catch (error) {
          reject(new Error('Failed to parse backup file.'));
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  }
};

export default db;