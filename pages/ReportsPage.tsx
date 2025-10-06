import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Student } from '../types';
import { Button } from '../components/common/Button';
import { scoreToGrade } from '../constants';
import { getStudentRemarks } from '../services/gradeService';

const ReportsPage: React.FC = () => {
  const { students, courses, settings } = useAppContext();
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  const generatePdf = (student: Student) => {
    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF();
    const { remark } = getStudentRemarks(student, courses);

    if (settings.institutionLogo) {
      doc.addImage(settings.institutionLogo, 'PNG', 15, 10, 30, 30);
    }

    doc.setFontSize(18);
    doc.text('Student Academic Report', 105, 25, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Name: ${student.name}`, 15, 50);
    doc.text(`Matric No: ${student.matricNo}`, 15, 57);
    doc.text(`Department: ${student.department}`, 15, 64);
    doc.text(`Session Registered: ${student.sessionRegistered}`, 15, 71);
    doc.text(`CGPA: ${student.cgpa.toFixed(2)}`, 15, 78);
    doc.text(`Remark: ${remark}`, 15, 85);
    
    let yPos = 95;
    student.results.forEach(result => {
        if (yPos > 250) { // Add new page if content overflows
          doc.addPage();
          yPos = 15;
        }
        doc.setFontSize(14);
        doc.text(`${result.session} - ${result.semester} Semester`, 15, yPos);
        yPos += 7;

        (doc as any).autoTable({
            startY: yPos,
            head: [['Course Code', 'Course Title', 'Units', 'Score', 'Grade']],
            body: result.courses.map(sc => {
                const course = courses.find(c => c.id === sc.courseId);
                return [
                    course?.code,
                    course?.title,
                    course?.units,
                    sc.score,
                    scoreToGrade(sc.score).grade
                ];
            }),
        });
        yPos = (doc as any).lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.text(`GPA: ${result.gpa.toFixed(2)}`, 15, yPos);
        yPos += 10;
    });
    
    doc.save(`${student.matricNo}_report.pdf`);
  };

  const generateExcel = (student: Student) => {
    const wb = (window as any).XLSX.utils.book_new();
    const { remark } = getStudentRemarks(student, courses);
    
    // Summary Sheet
    const summaryData = [
        { Field: 'Name', Value: student.name },
        { Field: 'Matric No', Value: student.matricNo },
        { Field: 'Department', Value: student.department },
        { Field: 'Session Registered', Value: student.sessionRegistered },
        { Field: 'CGPA', Value: student.cgpa.toFixed(2) },
        { Field: 'Remark', Value: remark },
    ];
    const summaryWs = (window as any).XLSX.utils.json_to_sheet(summaryData);
    (window as any).XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

    // Results per semester
    student.results.forEach((result) => {
        const reportData = result.courses.map(sc => {
            const course = courses.find(c => c.id === sc.courseId);
            const gradeInfo = scoreToGrade(sc.score);
            return {
                'Course Code': course?.code,
                'Course Title': course?.title,
                'Units': course?.units,
                'Score': sc.score,
                'Grade': gradeInfo.grade
            };
        });
        reportData.push({} as any); // Spacer row
        reportData.push({ 'Course Code': 'GPA', 'Course Title': result.gpa.toFixed(2)} as any);


        const ws = (window as any).XLSX.utils.json_to_sheet(reportData);
        (window as any).XLSX.utils.book_append_sheet(wb, ws, `${result.session} ${result.semester}`);
    });

    (window as any).XLSX.writeFile(wb, `${student.matricNo}_report.xlsx`);
  };

  const handleExportPdf = () => {
    if (selectedStudent) generatePdf(selectedStudent);
  };
  
  const handleExportExcel = () => {
    if (selectedStudent) generateExcel(selectedStudent);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Generate Reports</h2>
      
      <div>
        <label htmlFor="student-select" className="block text-sm font-medium text-gray-700">Select Student</label>
        <select
          id="student-select"
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
        >
          <option value="">-- Select a student --</option>
          {students.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({s.matricNo})</option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <div className="border-t pt-6 space-y-4">
          <h3 className="text-xl font-semibold">{selectedStudent.name}'s Report</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <p><span className="font-semibold">Matric No:</span> {selectedStudent.matricNo}</p>
            <p><span className="font-semibold">Department:</span> {selectedStudent.department}</p>
            <p><span className="font-semibold">Session:</span> {selectedStudent.sessionRegistered}</p>
            <p><span className="font-semibold">CGPA:</span> {selectedStudent.cgpa.toFixed(2)}</p>
            <p><span className="font-semibold">Remarks:</span> {getStudentRemarks(selectedStudent, courses).remark}</p>
          </div>
          <div className="flex space-x-2">
            <Button onClick={handleExportPdf}>Export as PDF</Button>
            <Button onClick={handleExportExcel} variant="secondary">Export as Excel</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;