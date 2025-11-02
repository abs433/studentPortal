import React, { useState, useEffect, useContext } from 'react';
import { Users, Book, Building, Briefcase } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { mockApi } from '../../services/mockApi';
import type { User } from '../../types';

interface Metric {
    totalStudents?: number;
    totalCourses?: number;
    totalCampuses?: number;
    totalTeachers?: number;
}

const StatCard: React.FC<{ icon: React.ElementType; title: string; value: number | string; color: string }> = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex items-center">
        <div className={`p-3 rounded-full mr-4 ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
    </div>
);

const Dashboard: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [metrics, setMetrics] = useState<Metric | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            if (user) {
                setLoading(true);
                const data = await mockApi.getDashboardMetrics(user);
                setMetrics(data);
                setLoading(false);
            }
        };
        fetchMetrics();
    }, [user]);

    if (loading || !metrics) {
        return <div className="text-center p-10">Loading dashboard...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.totalStudents !== undefined && (
                    <StatCard icon={Users} title="Total Students" value={metrics.totalStudents} color="bg-blue-500" />
                )}
                 {metrics.totalTeachers !== undefined && (
                    <StatCard icon={Briefcase} title="Total Teachers" value={metrics.totalTeachers} color="bg-orange-500" />
                )}
                {metrics.totalCourses !== undefined && (
                    <StatCard icon={Book} title="Total Courses" value={metrics.totalCourses} color="bg-green-500" />
                )}
                {metrics.totalCampuses !== undefined && (
                    <StatCard icon={Building} title="Total Campuses" value={metrics.totalCampuses} color="bg-purple-500" />
                )}
            </div>
        </div>
    );
};

export default Dashboard;