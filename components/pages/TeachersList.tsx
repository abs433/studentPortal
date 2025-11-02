import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { mockApi } from '../../services/mockApi';
import { Teacher, Role } from '../../types';
import { AuthContext } from '../../contexts/AuthContext';
import TeacherFormModal from '../modals/TeacherFormModal';
import ConfirmationModal from '../modals/ConfirmationModal';

const TeachersList: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);

    const fetchTeachers = async () => {
        setLoading(true);
        const campusId = user?.role === Role.CAMPUS_MANAGER ? user.campusId : undefined;
        const data = await mockApi.getTeachers(campusId);
        setTeachers(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchTeachers();
    }, [user]);

    const handleAdd = () => {
        setSelectedTeacher(null);
        setIsModalOpen(true);
    };

    const handleEdit = (teacher: Teacher) => {
        setSelectedTeacher(teacher);
        setIsModalOpen(true);
    };

    const handleDeleteRequest = (teacher: Teacher) => {
        setTeacherToDelete(teacher);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (teacherToDelete) {
            await mockApi.deleteTeacher(teacherToDelete.id);
            setIsConfirmModalOpen(false);
            setTeacherToDelete(null);
            fetchTeachers();
        }
    };
    
    const handleSave = () => {
        setIsModalOpen(false);
        fetchTeachers();
    };

    const filteredTeachers = useMemo(() => 
        teachers.filter(teacher => 
            teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
        ), [teachers, searchTerm]);

    if (loading) {
        return <div className="text-center p-10">Loading teachers...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teachers</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Teacher
                </button>
            </div>

            <div className="mb-4 relative">
                <input 
                    type="text"
                    placeholder="Search teachers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 pl-10 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Photo</th>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Phone</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTeachers.map(teacher => (
                            <tr key={teacher.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4">
                                    <img src={teacher.photoUrl} alt={teacher.name} className="w-10 h-10 rounded-full object-cover" />
                                </td>
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {teacher.name}
                                </th>
                                <td className="px-6 py-4">{teacher.email}</td>
                                <td className="px-6 py-4">{teacher.phone}</td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleEdit(teacher)} className="text-blue-500 hover:text-blue-700"><Edit className="w-5 h-5" /></button>
                                    <button onClick={() => handleDeleteRequest(teacher)} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <TeacherFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                teacher={selectedTeacher}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete the teacher "${teacherToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default TeachersList;