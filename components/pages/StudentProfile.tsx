import React, { useState, useEffect, useRef, useMemo, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockApi } from '../../services/mockApi';
// Fix: 'Role' is an enum, which has a runtime value, so it must be imported without the 'type' keyword.
import { Student, Course, Campus, StudentCourse, AttendanceRecord, Role } from '../../types';
import { ArrowLeft, Download, Mail, Phone, Building, GraduationCap, Calendar, CheckCircle, User as UserIcon, Cake, Users as GenderIcon, Home, PlusCircle, BookOpen } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import AttendanceFormModal from '../modals/AttendanceFormModal';
import { AuthContext } from '../../contexts/AuthContext';

interface EnrolledCourse extends Course, StudentCourse {}

interface FullStudent extends Student {
    campus: Campus;
    enrolledCourses: EnrolledCourse[];
}

const IdCard: React.FC<{ student: FullStudent, campusName: string, elementRef: React.RefObject<HTMLDivElement> }> = ({ student, campusName, elementRef }) => {
    // Note: In a real app, the public profile URL would point to a publicly accessible route.
    // For this demo, it links back to the internal profile page.
    const publicProfileUrl = `${window.location.origin}${window.location.pathname}#/students/${student.id}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=96x96&data=${encodeURIComponent(publicProfileUrl)}`;
    
    const validityYear = parseInt(student.batch) + 2;
    const validity = `12/31/${validityYear}`;

    const courseNames = student.enrolledCourses.slice(0, 2).map(c => c.name).join(', ');

    return (
        <div ref={elementRef} className="bg-white p-6 rounded-lg w-[320px] font-sans text-gray-800 shadow-lg border-2 border-primary-500">
            <div className="text-center border-b-2 border-primary-500 pb-3 mb-3">
                <h2 className="text-xl font-bold text-primary-700">Student Identity Card</h2>
                <p className="text-sm text-gray-500">{campusName}</p>
            </div>
            <div className="flex flex-col items-center space-y-3">
                <img src={student.photoUrl} alt={student.name} className="w-28 h-28 rounded-full object-cover border-4 border-primary-200" />
                <div className="text-center">
                    <h3 className="text-2xl font-semibold">{student.name}</h3>
                    <p className="text-lg font-mono text-primary-600">{student.studentId}</p>
                </div>
                <div className="text-left w-full text-sm space-y-1 bg-gray-50 p-3 rounded-md">
                    <p><strong>Courses:</strong> <span className="text-xs">{courseNames || 'N/A'}</span></p>
                    <p><strong>Batch:</strong> {student.batch}</p>
                    <p><strong>Valid Until:</strong> {validity}</p>
                </div>
                <img src={qrCodeUrl} alt="QR Code" className="w-24 h-24" />
            </div>
        </div>
    );
};

const StudentProfile: React.FC = () => {
    const { id: paramId } = useParams<{ id: string }>();
    const { user } = useContext(AuthContext);
    
    const [student, setStudent] = useState<FullStudent | null>(null);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
    const idCardRef = useRef<HTMLDivElement>(null);
    
    const isStudentView = user?.role === Role.STUDENT;
    const studentIdToFetch = isStudentView ? user?.studentId : paramId;

    const fetchStudentData = async () => {
        if (!studentIdToFetch) {
            setError("No student ID provided.");
            setLoading(false);
            return;
        }

        if (isStudentView && paramId) {
             setError("Access Denied: You can only view your own profile.");
             setLoading(false);
             return;
        }

        setLoading(true);
        setError('');
        try {
            const studentPromise = mockApi.getStudentById(studentIdToFetch);
            const attendancePromise = mockApi.getAttendanceForStudent(studentIdToFetch);
            const allCoursesPromise = mockApi.getCourses();
            
            const [studentData, attendanceData, allCourses] = await Promise.all([studentPromise, attendancePromise, allCoursesPromise]);
            
            if (studentData) {
                setStudent(studentData as FullStudent);
                setAttendance(attendanceData);

                const enrolledCourseIds = studentData.enrolledCourses.map(c => c.courseId);
                const available = allCourses.filter(c => 
                    c.campusIds.includes(studentData.campusId) && !enrolledCourseIds.includes(c.id)
                );
                setAvailableCourses(available);
            } else {
                setError("Student not found.");
            }
        } catch (e) {
            setError("Failed to fetch student data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchStudentData();
    }, [studentIdToFetch]);
    
    const handleSaveAttendance = () => {
        setIsAttendanceModalOpen(false);
        fetchStudentData();
    };

    const handleEnroll = async (courseId: string) => {
        if (!student) return;
        try {
            await mockApi.studentEnrollCourse(student.id, courseId);
            await fetchStudentData(); // Refetch all data to update UI
        } catch (error) {
            console.error("Enrollment failed:", error);
            alert(`Enrollment failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    };

    const courseMap = useMemo(() => {
        return student?.enrolledCourses.reduce((acc, course) => {
            acc[course.id] = course.name;
            return acc;
        }, {} as Record<string, string>) ?? {};
    }, [student]);

    const handleDownloadIdCard = () => {
        if (!idCardRef.current || !student) return;

        html2canvas(idCardRef.current, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`${student.studentId}_ID_Card.pdf`);
        });
    };

    if (loading) return <div className="text-center p-10">Loading profile...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;
    if (!student) return <div className="text-center p-10 text-red-500">Student not found.</div>;

    return (
        <div>
            {!isStudentView && (
                 <Link to="/students" className="flex items-center text-primary-600 hover:underline mb-6">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Students List
                </Link>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Personal Info Card */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center mb-8">
                            <img src={student.photoUrl} alt={student.name} className="w-32 h-32 rounded-full object-cover mr-8 mb-4 sm:mb-0 border-4 border-primary-200" />
                            <div>
                                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{student.name}</h1>
                                <p className="text-xl font-mono text-primary-600 dark:text-primary-400 mt-1">{student.studentId}</p>
                            </div>
                        </div>

                        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Personal Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
                            <p className="flex items-center"><UserIcon className="w-5 h-5 mr-3 text-primary-500" /> Father: {student.fatherName}</p>
                            <p className="flex items-center"><Cake className="w-5 h-5 mr-3 text-primary-500" /> DOB: {new Date(student.dob).toLocaleDateString()}</p>
                            <p className="flex items-center"><GenderIcon className="w-5 h-5 mr-3 text-primary-500" /> Gender: {student.gender}</p>
                            <p className="flex items-center"><Mail className="w-5 h-5 mr-3 text-primary-500" /> {student.email}</p>
                            <p className="flex items-center"><Phone className="w-5 h-5 mr-3 text-primary-500" /> {student.phone}</p>
                            <p className="flex items-center"><Building className="w-5 h-5 mr-3 text-primary-500" /> {student.campus.name}</p>
                            <p className="flex items-center"><Calendar className="w-5 h-5 mr-3 text-primary-500" /> Batch: {student.batch}</p>
                            <p className="flex items-center"><CheckCircle className="w-5 h-5 mr-3 text-primary-500" /> Status: {student.status}</p>
                            <p className="flex items-center md:col-span-2"><Home className="w-5 h-5 mr-3 text-primary-500" /> Address: {student.address}</p>
                        </div>
                    </div>
                    
                    {/* Enrolled Courses Card */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
                        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Enrolled Courses</h2>
                         <ul className="space-y-3">
                            {student.enrolledCourses.map(course => (
                                <li key={course.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                                    <div className="flex items-center">
                                        <GraduationCap className="w-5 h-5 mr-4 text-primary-500" />
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-white">{course.name}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{course.code}</p>
                                        </div>
                                    </div>
                                    <div className="mt-2 pl-9 text-sm text-gray-600 dark:text-gray-300 grid grid-cols-2 gap-x-4">
                                        <p><strong>Enrolled:</strong> {new Date(course.enrolledAt).toLocaleDateString()}</p>
                                        <p><strong>Status:</strong> {course.status}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Available Courses Card (Student View Only) */}
                    {isStudentView && availableCourses.length > 0 && (
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
                            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Available Courses for Enrollment</h2>
                            <ul className="space-y-3">
                                {availableCourses.map(course => (
                                    <li key={course.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md flex flex-col sm:flex-row justify-between sm:items-center">
                                        <div className="flex items-center mb-2 sm:mb-0">
                                            <BookOpen className="w-5 h-5 mr-4 text-primary-500" />
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-white">{course.name}</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">{course.code} &middot; {course.duration} &middot; ${course.fee}</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => handleEnroll(course.id)}
                                            className="px-4 py-2 self-start sm:self-center bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition text-sm font-medium"
                                        >
                                            Enroll Now
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    {/* Attendance Records Card */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                             <h2 className="text-2xl font-semibold">Attendance Records</h2>
                             {!isStudentView && (
                                <button onClick={() => setIsAttendanceModalOpen(true)} className="flex items-center text-sm px-3 py-1.5 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition">
                                    <PlusCircle className="w-4 h-4 mr-2"/> Add Record
                                </button>
                             )}
                        </div>
                        <div className="overflow-x-auto max-h-96">
                             <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Date</th>
                                        <th scope="col" className="px-6 py-3">Course</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attendance.length > 0 ? attendance.map(rec => (
                                        <tr key={rec.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                                            <td className="px-6 py-4">{new Date(rec.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4">{courseMap[rec.courseId] ?? 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                 <span className={`px-2 py-1 text-xs font-medium rounded-full ${rec.status === 'Present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {rec.status}
                                                 </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={3} className="text-center py-6">No attendance records found.</td>
                                        </tr>
                                    )}
                                </tbody>
                             </table>
                        </div>
                    </div>

                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <h2 className="text-xl font-semibold mb-4">Actions</h2>
                        <button onClick={handleDownloadIdCard} className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition">
                            <Download className="w-5 h-5 mr-2" />
                            Download ID Card
                        </button>
                    </div>
                    <div className="flex justify-center">
                        <IdCard student={student} campusName={student.campus.name} elementRef={idCardRef} />
                    </div>
                </div>
            </div>
            
            {!isStudentView && (
                <AttendanceFormModal 
                    isOpen={isAttendanceModalOpen}
                    onClose={() => setIsAttendanceModalOpen(false)}
                    onSave={handleSaveAttendance}
                    studentId={student.id}
                    enrolledCourses={student.enrolledCourses}
                />
            )}
        </div>
    );
};

export default StudentProfile;