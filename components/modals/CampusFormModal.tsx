import React, { useState, useEffect, useMemo } from 'react';
import { Campus, User } from '../../types';
import { mockApi } from '../../services/mockApi';

interface CampusFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    campus: Campus | null;
    managers: User[];
}

const CampusFormModal: React.FC<CampusFormModalProps> = ({ isOpen, onClose, onSave, campus, managers }) => {
    const [formData, setFormData] = useState<Partial<Campus>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData(campus ? { ...campus } : {});
        }
    }, [isOpen, campus]);
    
    const availableManagers = useMemo(() => 
        managers.filter(manager => !manager.campusId || manager.campusId === campus?.id),
    [managers, campus]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (campus) {
                await mockApi.updateCampus(campus.id, formData);
            } else {
                await mockApi.addCampus(formData as any);
            }
            onSave();
        } catch (error) {
            console.error('Failed to save campus', error);
        } finally {
            setLoading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-6">{campus ? 'Edit Campus' : 'Add Campus'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formData.name || ''} onChange={handleChange} placeholder="Campus Name" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    <input name="location" value={formData.location || ''} onChange={handleChange} placeholder="Location" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                    <select name="managerUid" value={formData.managerUid || ''} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600">
                        <option value="">Select a Manager</option>
                        {availableManagers.map(manager => (
                            <option key={manager.id} value={manager.id}>{manager.name}</option>
                        ))}
                    </select>
                    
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

export default CampusFormModal;