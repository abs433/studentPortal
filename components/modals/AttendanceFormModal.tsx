import React, { useState, useEffect } from 'react';
import { AttendanceRecord, AttendanceStatus, Course } from '../../types';
import { mockApi } from '../../services/mockApi';

interface AttendanceFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    studentId: string;
    enrolledCourses: Course[];
}

const AttendanceFormModal: React.FC<AttendanceFormModalProps> = ({ isOpen, onClose, onSave, studentId, enrolledCourses }) => {
    const [formData, setFormData] = useState<Omit<AttendanceRecord, 'id' | 'studentId'>>({
        date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        courseId: '',
        status: AttendanceStatus.PRESENT,
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && enrolledCourses.length > 0) {
            // Reset form on open
            setFormData({
                date: new Date().toISOString().split('T')[0],
                courseId: enrolledCourses[0].id, // Default to first course
                status: AttendanceStatus.PRESENT,
            });
        }
    }, [isOpen, enrolledCourses]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.courseId) {
            alert("Please select a course.");
            return;
        }
        setLoading(true);
        try {
            await mockApi.addAttendanceRecord({ ...formData, studentId });
            onSave();
        } catch (error) {
            console.error('Failed to save attendance record', error);
        } finally {
            setLoading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6">Add Attendance Record</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                        <input id="date" name="date" type="date" value={formData.date} onChange={handleChange} required className="mt-1 w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                     <div>
                        <label htmlFor="courseId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Course</label>
                        <select id="courseId" name="courseId" value={formData.courseId} onChange={handleChange} required className="mt-1 w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                           <option value="" disabled>Select a course</option>
                           {enrolledCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                        <select id="status" name="status" value={formData.status} onChange={handleChange} required className="mt-1 w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                           {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:bg-primary-300">
                            {loading ? 'Saving...' : 'Save Record'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AttendanceFormModal;
