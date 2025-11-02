import React, { useState, useEffect, useContext } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { mockApi } from '../../services/mockApi';
import { Course, Campus, Role } from '../../types';
import CourseFormModal from '../modals/CourseFormModal';
import ConfirmationModal from '../modals/ConfirmationModal';
import { AuthContext } from '../../contexts/AuthContext';

const Courses: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState<Course[]>([]);
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

    const fetchCoursesAndCampuses = async () => {
        if (!user) return;
        setLoading(true);
        const campusIdForFilter = user.role === Role.CAMPUS_MANAGER ? user.campusId : undefined;
        
        const coursesPromise = mockApi.getCourses(campusIdForFilter);
        const campusesPromise = mockApi.getCampuses(); // Fetch all for display purposes
        
        const [coursesData, campusesData] = await Promise.all([coursesPromise, campusesPromise]);

        setCourses(coursesData);
        setCampuses(campusesData);
        setLoading(false);
    };

    useEffect(() => {
        fetchCoursesAndCampuses();
    }, [user]);

    const handleAdd = () => {
        setSelectedCourse(null);
        setIsModalOpen(true);
    };

    const handleEdit = (course: Course) => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    const handleDeleteRequest = (course: Course) => {
        setCourseToDelete(course);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (courseToDelete) {
            await mockApi.deleteCourse(courseToDelete.id);
            setIsConfirmModalOpen(false);
            setCourseToDelete(null);
            fetchCoursesAndCampuses();
        }
    };
    
    const handleSave = () => {
        setIsModalOpen(false);
        fetchCoursesAndCampuses();
    };
    
    const getCampusNames = (campusIds: string[]) => {
        if (!campusIds || campusIds.length === 0) return 'N/A';
        return campusIds.map(id => campuses.find(c => c.id === id)?.name || id).join(', ');
    };

    if (loading) {
        return <div className="text-center p-10">Loading courses...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Courses</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Course
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Code</th>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Duration</th>
                            <th scope="col" className="px-6 py-3">Fee</th>
                            <th scope="col" className="px-6 py-3">Offered In</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => (
                            <tr key={course.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {course.code}
                                </th>
                                <td className="px-6 py-4">{course.name}</td>
                                <td className="px-6 py-4">{course.duration}</td>
                                <td className="px-6 py-4">${course.fee}</td>
                                <td className="px-6 py-4">{getCampusNames(course.campusIds)}</td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleEdit(course)} className="text-blue-500 hover:text-blue-700"><Edit className="w-5 h-5" /></button>
                                    <button onClick={() => handleDeleteRequest(course)} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <CourseFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                course={selectedCourse}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete the course "${courseToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default Courses;