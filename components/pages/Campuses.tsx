import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { mockApi } from '../../services/mockApi';
import { Campus, User, Role } from '../../types';
import CampusFormModal from '../modals/CampusFormModal';
import ConfirmationModal from '../modals/ConfirmationModal';

const Campuses: React.FC = () => {
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [managers, setManagers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [campusToDelete, setCampusToDelete] = useState<Campus | null>(null);

    const fetchCampusesAndManagers = async () => {
        setLoading(true);
        const campusesPromise = mockApi.getCampuses();
        const managersPromise = mockApi.getUsersByRole(Role.CAMPUS_MANAGER);
        const [campusesData, managersData] = await Promise.all([campusesPromise, managersPromise]);
        setCampuses(campusesData);
        setManagers(managersData);
        setLoading(false);
    };

    useEffect(() => {
        fetchCampusesAndManagers();
    }, []);
    
    const managerMap = useMemo(() => 
        managers.reduce((acc, manager) => {
            acc[manager.id] = manager.name;
            return acc;
        }, {} as Record<string, string>), 
    [managers]);

    const handleAdd = () => {
        setSelectedCampus(null);
        setIsModalOpen(true);
    };

    const handleEdit = (campus: Campus) => {
        setSelectedCampus(campus);
        setIsModalOpen(true);
    };

    const handleDeleteRequest = (campus: Campus) => {
        setCampusToDelete(campus);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (campusToDelete) {
            await mockApi.deleteCampus(campusToDelete.id);
            setIsConfirmModalOpen(false);
            setCampusToDelete(null);
            fetchCampusesAndManagers();
        }
    };
    
    const handleSave = () => {
        setIsModalOpen(false);
        fetchCampusesAndManagers();
    };

    if (loading) {
        return <div className="text-center p-10">Loading campuses...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Campuses</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Campus
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Campus Name</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                            <th scope="col" className="px-6 py-3">Manager</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {campuses.map(campus => (
                            <tr key={campus.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {campus.name}
                                </th>
                                <td className="px-6 py-4">{campus.location}</td>
                                <td className="px-6 py-4">{campus.managerUid ? managerMap[campus.managerUid] : 'Unassigned'}</td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleEdit(campus)} className="text-blue-500 hover:text-blue-700"><Edit className="w-5 h-5" /></button>
                                    <button onClick={() => handleDeleteRequest(campus)} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <CampusFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                campus={selectedCampus}
                managers={managers}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete the campus "${campusToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default Campuses;