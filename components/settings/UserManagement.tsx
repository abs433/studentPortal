import React, { useState, useEffect, useMemo } from 'react';
import { mockApi } from '../../services/mockApi';
import { User, Campus } from '../../types';

const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const usersPromise = mockApi.getAllUsers();
                const campusesPromise = mockApi.getCampuses();
                const [usersData, campusesData] = await Promise.all([usersPromise, campusesPromise]);
                setUsers(usersData);
                setCampuses(campusesData);
            } catch (error) {
                console.error("Failed to fetch user data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const campusMap = useMemo(() =>
        campuses.reduce((acc, campus) => {
            acc[campus.id] = campus.name;
            return acc;
        }, {} as Record<string, string>),
    [campuses]);

    if (loading) {
        return <p className="text-gray-500 dark:text-gray-400 py-4">Loading users...</p>;
    }

    return (
        <div className="mt-4 overflow-x-auto">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg shadow-inner">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Role</th>
                            <th scope="col" className="px-6 py-3">Campus</th>
                            <th scope="col" className="px-6 py-3">Created At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b dark:border-gray-600">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {user.name}
                                </th>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.role}</td>
                                <td className="px-6 py-4">{user.campusId ? campusMap[user.campusId] : 'N/A'}</td>
                                <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
