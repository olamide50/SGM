
import React, { useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Card } from '../components/common/Card';
import { getStudentRemarks } from '../services/gradeService';
import { StudentsIcon } from '../components/icons/StudentsIcon';
import { ReportsIcon } from '../components/icons/ReportsIcon';

const Dashboard: React.FC = () => {
  const { students, courses } = useAppContext();

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const totalCGPA = students.reduce((sum, s) => sum + s.cgpa, 0);
    const averageGPA = totalStudents > 0 ? (totalCGPA / totalStudents).toFixed(2) : 'N/A';

    let studentsProceeding = 0;
    let studentsWithCarryovers = 0;

    students.forEach(student => {
      const { remark } = getStudentRemarks(student, courses);
      if (remark === 'Proceed') {
        studentsProceeding++;
      } else if (remark === 'Carryover') {
        studentsWithCarryovers++;
      }
    });

    return { totalStudents, averageGPA, studentsProceeding, studentsWithCarryovers };
  }, [students, courses]);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          title="Total Students"
          value={stats.totalStudents}
          icon={<StudentsIcon className="w-8 h-8 text-white" />}
          color="#006400"
        />
        <Card
          title="Average CGPA"
          value={stats.averageGPA}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
          color="#228B22"
        />
        <Card
          title="Students Proceeding"
          value={stats.studentsProceeding}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
          color="#3CB371"
        />
        <Card
          title="Students with Carryovers"
          value={stats.studentsWithCarryovers}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
          color="#FF6347"
        />
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">Welcome to SGM</h3>
        <p className="text-gray-600">
          This is your central hub for managing student academic records. Use the navigation above to manage students, courses, generate reports, or configure application settings. All data is saved automatically and stored securely in your browser for offline access.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
