import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Download } from 'lucide-react';
import { mockApi } from '../../services/mockApi';
import { Student, Role, Campus } from '../../types';
import { AuthContext } from '../../contexts/AuthContext';
import StudentFormModal from '../modals/StudentFormModal';
import ConfirmationModal from '../modals/ConfirmationModal';

const StudentsList: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [students, setStudents] = useState<Student[]>([]);
    const [campuses, setCampuses] = useState<Campus[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchStudentsAndCampuses = async () => {
        if (!user) return;
        setLoading(true);
        const campusId = user.role === Role.CAMPUS_MANAGER ? user.campusId : undefined;
        const studentsPromise = mockApi.getStudents(campusId);
        
        const campusesPromise = user.role === Role.SUPER_ADMIN 
            ? mockApi.getCampuses() 
            : Promise.resolve([]);

        const [studentsData, campusesData] = await Promise.all([studentsPromise, campusesPromise]);

        setStudents(studentsData);
        setCampuses(campusesData);
        setLoading(false);
    };

    useEffect(() => {
        fetchStudentsAndCampuses();
    }, [user]);

    const campusMap = useMemo(() => 
        campuses.reduce((acc, campus) => {
            acc[campus.id] = campus.name;
            return acc;
        }, {} as Record<string, string>), 
    [campuses]);

    const handleAdd = () => {
        setSelectedStudent(null);
        setIsFormModalOpen(true);
    };

    const handleEdit = (student: Student) => {
        setSelectedStudent(student);
        setIsFormModalOpen(true);
    };

    const handleDeleteRequest = (student: Student) => {
        setStudentToDelete(student);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (studentToDelete) {
            await mockApi.deleteStudent(studentToDelete.id);
            setIsConfirmModalOpen(false);
            setStudentToDelete(null);
            fetchStudentsAndCampuses();
        }
    };
    
    const handleSave = () => {
        setIsFormModalOpen(false);
        fetchStudentsAndCampuses();
    };

    const filteredStudents = useMemo(() => 
        students.filter(student => 
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
        ), [students, searchTerm]);

    const handleExport = () => {
        if (filteredStudents.length === 0) {
            alert("No students to export.");
            return;
        }
    
        const headers = [
            "Student ID", "Name", "Father's Name", "Email", "Phone", "Campus", "Batch", 
            "Status", "DOB", "Gender", "Address"
        ];
    
        const csvRows = [headers.join(',')];
    
        for (const student of filteredStudents) {
            const campusName = campusMap[student.campusId] || 'N/A';
            const values = [
                student.studentId, student.name, student.fatherName, student.email,
                student.phone, campusName, student.batch, student.status,
                student.dob, student.gender, student.address
            ].map(value => `"${String(value || '').replace(/"/g, '""')}"`);
            
            csvRows.push(values.join(','));
        }
    
        const csvContent = csvRows.join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        const timestamp = new Date().toISOString().slice(0, 10);
        link.setAttribute("download", `students_export_${timestamp}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return <div className="text-center p-10">Loading students...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Students</h1>
                <div className="flex items-center space-x-2">
                    <button
                        onClick={handleExport}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
                    >
                        <Download className="w-5 h-5 mr-2" />
                        Export to Excel
                    </button>
                    <button
                        onClick={handleAdd}
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add Student
                    </button>
                </div>
            </div>

            <div className="mb-4 relative">
                <input 
                    type="text"
                    placeholder="Search students..."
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
                            <th scope="col" className="px-6 py-3">Student ID</th>
                            <th scope="col" className="px-6 py-3">Name</th>
                            {user?.role === Role.SUPER_ADMIN && <th scope="col" className="px-6 py-3">Campus</th>}
                            <th scope="col" className="px-6 py-3">Batch</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map(student => (
                            <tr key={student.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4">
                                    <img src={student.photoUrl} alt={student.name} className="w-10 h-10 rounded-full object-cover" />
                                </td>
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    <Link to={`/students/${student.id}`} className="text-primary-600 hover:underline">{student.studentId}</Link>
                                </th>
                                <td className="px-6 py-4">{student.name}</td>
                                {user?.role === Role.SUPER_ADMIN && <td className="px-6 py-4">{campusMap[student.campusId] ?? 'N/A'}</td>}
                                <td className="px-6 py-4">{student.batch}</td>
                                <td className="px-6 py-4">{student.email}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${student.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{student.status}</span>
                                </td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleEdit(student)} className="text-blue-500 hover:text-blue-700"><Edit className="w-5 h-5" /></button>
                                    <button onClick={() => handleDeleteRequest(student)} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <StudentFormModal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={handleSave}
                student={selectedStudent}
            />
            
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete the student "${studentToDelete?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default StudentsList;