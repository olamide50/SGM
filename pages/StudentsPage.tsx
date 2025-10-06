import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Student } from '../types';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { getStudentRemarks } from '../services/gradeService';

// This is a simplified form. A real app might have nested forms for results.
const StudentForm: React.FC<{ student?: Student; onSave: (student: Student | Omit<Student, 'id' | 'results' | 'cgpa'>) => void; onCancel: () => void; }> = ({ student, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: student?.name || '',
    matricNo: student?.matricNo || '',
    department: student?.department || '',
    sessionRegistered: student?.sessionRegistered || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(student ? { ...student, ...formData } : formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Full Name</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Matriculation Number</label>
        <input type="text" name="matricNo" value={formData.matricNo} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
       <div>
        <label className="block text-sm font-medium text-gray-700">Department</label>
        <input type="text" name="department" value={formData.department} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Session Registered</label>
        <input type="text" name="sessionRegistered" value={formData.sessionRegistered} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="e.g., 2023/2024" required />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save Student</Button>
      </div>
    </form>
  );
};


const StudentsPage: React.FC = () => {
  const { students, courses, addStudent, updateStudent, deleteStudent, setStudents } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>(undefined);
  
  const handleAddClick = () => {
    setEditingStudent(undefined);
    setIsModalOpen(true);
  };
  
  const handleEditClick = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };
  
  const handleSave = (studentData: Student | Omit<Student, 'id'| 'results' | 'cgpa'>) => {
    if ('id' in studentData) {
      updateStudent(studentData);
    } else {
      addStudent(studentData);
    }
    setIsModalOpen(false);
    setEditingStudent(undefined);
  };

  const handleDelete = (studentId: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      deleteStudent(studentId);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = (window as any).XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = (window as any).XLSX.utils.sheet_to_json(worksheet);
        
        const newStudents: Student[] = json.map(row => ({
            id: new Date().toISOString() + Math.random(),
            name: row['Name'],
            matricNo: row['Matric No'],
            department: row['Department'],
            sessionRegistered: row['Session Registered'] || '',
            results: [], // Results import would be more complex
            cgpa: 0,
        }));
        
        setStudents(prev => [...prev, ...newStudents]);
        alert(`${newStudents.length} students imported successfully!`);
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
       <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Manage Students</h2>
        <div className="flex space-x-2">
            <Button onClick={handleAddClick}>Add New Student</Button>
            <label className="bg-secondary hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-md cursor-pointer transition-all duration-300 shadow-sm">
                Import from Excel
                <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImport} />
            </label>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matric No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CGPA</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.map((student) => {
               const { remark } = getStudentRemarks(student, courses);
               let remarkColorClass = '';
               switch (remark) {
                 case 'Proceed':
                   remarkColorClass = 'text-green-800 bg-green-100';
                   break;
                 case 'Carryover':
                   remarkColorClass = 'text-yellow-800 bg-yellow-100';
                   break;
                 case 'Repeat Semester':
                   remarkColorClass = 'text-red-800 bg-red-100';
                   break;
                 default:
                   remarkColorClass = 'text-gray-800 bg-gray-100';
               }

              return (
                <tr key={student.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.matricNo}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.department}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.sessionRegistered}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.cgpa.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${remarkColorClass}`}>
                      {remark}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <Button variant="secondary" onClick={() => handleEditClick(student)} className="text-xs px-2 py-1">Edit</Button>
                    <Button variant="danger" onClick={() => handleDelete(student.id)} className="text-xs px-2 py-1">Delete</Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingStudent ? 'Edit Student' : 'Add New Student'}>
        <StudentForm student={editingStudent} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default StudentsPage;