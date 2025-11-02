import React, { useState, useEffect, useContext } from 'react';
import { Course, Campus, Role } from '../../types';
import { mockApi } from '../../services/mockApi';
import { AuthContext } from '../../contexts/AuthContext';

interface CourseFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    course: Course | null;
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({ isOpen, onClose, onSave, course }) => {
    const { user } = useContext(AuthContext);
    const [formData, setFormData] = useState<Partial<Course>>({ campusIds: [] });
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const isManager = user?.role === Role.CAMPUS_MANAGER;
            const isNewCourse = !course;
            
            let initialData: Partial<Course> = { fee: 0, campusIds: [] };
            if (course) {
                initialData = { ...course };
            } else if (isManager && isNewCourse && user.campusId) {
                initialData.campusIds = [user.campusId];
            }
            
            setFormData(initialData);
            mockApi.getCampuses().then(setCampuses);
        }
    }, [isOpen, course, user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const finalValue = type === 'number' ? parseFloat(value) : value;
        setFormData(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleCampusChange = (campusId: string) => {
        const currentIds = formData.campusIds || [];
        const newIds = currentIds.includes(campusId)
            ? currentIds.filter(id => id !== campusId)
            : [...currentIds, campusId];
        setFormData(prev => ({ ...prev, campusIds: newIds }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (course) {
                await mockApi.updateCourse(course.id, formData);
            } else {
                await mockApi.addCourse(formData as any);
            }
            onSave();
        } catch (error) {
            console.error('Failed to save course', error);
        } finally {
            setLoading(false);
        }
    };
    
    if (!isOpen) return null;

    const isCampusSelectionHidden = user?.role === Role.CAMPUS_MANAGER && !course;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6">{course ? 'Edit Course' : 'Add Course'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input name="name" value={formData.name || ''} onChange={handleChange} placeholder="Course Name" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                      <input name="code" value={formData.code || ''} onChange={handleChange} placeholder="Course Code" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                      <input name="duration" value={formData.duration || ''} onChange={handleChange} placeholder="Duration (e.g., 6 Months)" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                      <input name="fee" type="number" value={formData.fee || 0} onChange={handleChange} placeholder="Fee" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <textarea name="description" value={formData.description || ''} onChange={handleChange} placeholder="Description" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" rows={3}></textarea>
                    
                    {!isCampusSelectionHidden && (
                        <div>
                            <h3 className="text-lg font-semibold pt-4 mb-2">Offered at Campuses</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto p-2 border rounded">
                                {campuses.map(campus => (
                                    <label key={campus.id} className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            checked={(formData.campusIds || []).includes(campus.id)}
                                            onChange={() => handleCampusChange(campus.id)}
                                        />
                                        <span>{campus.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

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

export default CourseFormModal;