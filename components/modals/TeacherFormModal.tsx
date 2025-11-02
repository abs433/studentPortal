import React, { useState, useEffect, useContext } from 'react';
import { Teacher, Campus, Course, Role } from '../../types';
import { mockApi } from '../../services/mockApi';
import { AuthContext } from '../../contexts/AuthContext';

interface TeacherFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    teacher: Teacher | null;
}

const TeacherFormModal: React.FC<TeacherFormModalProps> = ({ isOpen, onClose, onSave, teacher }) => {
    const { user } = useContext(AuthContext);
    const [formData, setFormData] = useState<Partial<Teacher>>({});
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            const initialData = teacher ? { ...teacher } : { assignedCourseIds: [] };
            setFormData(initialData);
            setImagePreview(teacher?.photoUrl || null);
            
            mockApi.getCourses().then(setCourses);
            
            if (user?.role === Role.SUPER_ADMIN) {
                mockApi.getCampuses().then(setCampuses);
            } else if (user?.role === Role.CAMPUS_MANAGER) {
                mockApi.getCampuses().then(allCampuses => {
                    setCampuses(allCampuses.filter(c => c.id === user.campusId));
                    if (!teacher) {
                        setFormData(prev => ({ ...prev, campusId: user.campusId }));
                    }
                });
            }
        } else {
            setImagePreview(null);
        }
    }, [isOpen, teacher, user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImagePreview(result);
                setFormData(prev => ({ ...prev, photoUrl: result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCourseChange = (courseId: string) => {
        const currentIds = formData.assignedCourseIds || [];
        const newIds = currentIds.includes(courseId)
            ? currentIds.filter(id => id !== courseId)
            : [...currentIds, courseId];
        setFormData(prev => ({ ...prev, assignedCourseIds: newIds }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (teacher) {
                await mockApi.updateTeacher(teacher.id, formData);
            } else {
                await mockApi.addTeacher(formData as any);
            }
            onSave();
        } catch (error) {
            console.error('Failed to save teacher', error);
        } finally {
            setLoading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6">{teacher ? 'Edit Teacher' : 'Add Teacher'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="flex items-center gap-4 mb-4">
                        <img src={imagePreview || 'https://i.pravatar.cc/150'} alt="Teacher Preview" className="w-24 h-24 rounded-full object-cover border-2 border-gray-200" />
                        <div>
                            <label htmlFor="photoUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Teacher Photo</label>
                            <input 
                                id="photoUrl"
                                name="photoUrl" 
                                type="file" 
                                accept="image/*" 
                                onChange={handlePhotoChange} 
                                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 dark:file:bg-primary-700/50 file:text-primary-700 dark:file:text-primary-200 hover:file:bg-primary-100 dark:hover:file:bg-primary-700" 
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="name" value={formData.name || ''} onChange={handleChange} placeholder="Full Name" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="email" type="email" value={formData.email || ''} onChange={handleChange} placeholder="Email Address" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <input name="phone" value={formData.phone || ''} onChange={handleChange} placeholder="Phone Number" className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        <select name="campusId" value={formData.campusId || ''} onChange={handleChange} required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" disabled={user?.role === Role.CAMPUS_MANAGER}>
                            <option value="">Select Campus</option>
                            {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <h3 className="text-lg font-semibold mt-6 mb-2">Assigned Courses</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border rounded">
                        {courses.map(course => (
                            <label key={course.id} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={(formData.assignedCourseIds || []).includes(course.id)}
                                    onChange={() => handleCourseChange(course.id)}
                                />
                                <span>{course.name}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex justify-end gap-4 mt-8">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:bg-primary-300">
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TeacherFormModal;