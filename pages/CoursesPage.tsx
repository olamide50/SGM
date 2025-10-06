
import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Course } from '../types';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

const CourseForm: React.FC<{ course?: Course; onSave: (course: Course | Omit<Course, 'id'>) => void; onCancel: () => void; }> = ({ course, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    code: course?.code || '',
    title: course?.title || '',
    units: course?.units || 0,
    isCompulsory: course?.isCompulsory || true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: name === 'units' ? parseInt(value) : value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(course ? { ...course, ...formData } : formData);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Course Code</label>
        <input type="text" name="code" value={formData.code} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Course Title</label>
        <input type="text" name="title" value={formData.title} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Credit Units</label>
        <input type="number" name="units" value={formData.units} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required min="0" />
      </div>
      <div className="flex items-center">
        <input type="checkbox" name="isCompulsory" checked={formData.isCompulsory} onChange={handleChange} className="h-4 w-4 text-primary border-gray-300 rounded" />
        <label className="ml-2 block text-sm text-gray-900">Is Compulsory?</label>
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save Course</Button>
      </div>
    </form>
  );
};

const CoursesPage: React.FC = () => {
  const { courses, addCourse, updateCourse, deleteCourse } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | undefined>(undefined);
  
  const handleAddClick = () => {
    setEditingCourse(undefined);
    setIsModalOpen(true);
  };

  const handleEditClick = (course: Course) => {
    setEditingCourse(course);
    setIsModalOpen(true);
  };
  
  const handleSave = (courseData: Course | Omit<Course, 'id'>) => {
    if ('id' in courseData) {
      updateCourse(courseData);
    } else {
      addCourse(courseData);
    }
    setIsModalOpen(false);
    setEditingCourse(undefined);
  };

  const handleDelete = (courseId: string) => {
    if (window.confirm('Are you sure you want to delete this course? This will also remove it from all student records.')) {
      deleteCourse(courseId);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Manage Courses</h2>
        <Button onClick={handleAddClick}>Add New Course</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Units</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {courses.map((course) => (
              <tr key={course.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.code}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.units}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${course.isCompulsory ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {course.isCompulsory ? 'Compulsory' : 'Elective'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <Button variant="secondary" onClick={() => handleEditClick(course)} className="text-xs px-2 py-1">Edit</Button>
                  <Button variant="danger" onClick={() => handleDelete(course.id)} className="text-xs px-2 py-1">Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCourse ? 'Edit Course' : 'Add New Course'}>
        <CourseForm course={editingCourse} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default CoursesPage;
