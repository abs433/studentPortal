import { Role, User, Campus, Course, Student, StudentStatus, Teacher, Gender, CourseEnrollmentStatus, StudentCourse, AttendanceRecord, AttendanceStatus } from '../types';

let users: User[] = [
  { id: '1', email: 'admin@test.com', name: 'Admin User', role: Role.SUPER_ADMIN, createdAt: new Date('2023-01-01').toISOString() },
  { id: '2', email: 'manager@test.com', name: 'Campus Manager', role: Role.CAMPUS_MANAGER, campusId: 'c1', createdAt: new Date('2023-01-15').toISOString() },
  { id: '3', email: 'manager2@test.com', name: 'New Manager', role: Role.CAMPUS_MANAGER, createdAt: new Date('2023-02-01').toISOString() },
  { id: '4', email: 'student@test.com', name: 'Alice Johnson', role: Role.STUDENT, studentId: 's1', createdAt: new Date('2023-09-01').toISOString() },
];

let campuses: Campus[] = [
  { id: 'c1', name: 'Main Campus', location: 'New York, NY', managerUid: '2' },
  { id: 'c2', name: 'West Campus', location: 'Los Angeles, CA' },
];

let courses: Course[] = [
  { id: 'crs1', name: 'Introduction to Computer Science', code: 'CS101', description: 'Fundamentals of programming and computer science.', duration: '6 Months', fee: 500, campusIds: ['c1', 'c2'] },
  { id: 'crs2', name: 'Advanced Mathematics', code: 'MATH201', description: 'Calculus and linear algebra.', duration: '4 Months', fee: 750, campusIds: ['c2'] },
  { id: 'crs3', name: 'Web Development', code: 'WEB301', description: 'Full-stack web development with React and Node.js.', duration: '1 Year', fee: 1200, campusIds: ['c1'] },
];

let students: Student[] = [
  { 
    id: 's1', 
    studentId: 'S2023001', 
    name: 'Alice Johnson', 
    fatherName: 'John Johnson',
    dob: '2003-05-15',
    gender: Gender.FEMALE,
    email: 'alice@test.com', 
    phone: '123-456-7890', 
    photoUrl: 'https://i.pravatar.cc/150?u=alice', 
    campusId: 'c1', 
    batch: '2023', 
    status: StudentStatus.ACTIVE, 
    courses: [
        { courseId: 'crs1', enrolledAt: new Date('2023-09-01').toISOString(), status: CourseEnrollmentStatus.ENROLLED },
    ],
    address: '123 Maple Street, New York, NY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  { 
    id: 's2', 
    studentId: 'S2023002', 
    name: 'Bob Smith', 
    fatherName: 'Robert Smith',
    dob: '2003-02-20',
    gender: Gender.MALE,
    email: 'bob@test.com', 
    phone: '123-456-7891', 
    photoUrl: 'https://i.pravatar.cc/150?u=bob', 
    campusId: 'c1', 
    batch: '2023', 
    status: StudentStatus.ACTIVE, 
    courses: [
        { courseId: 'crs1', enrolledAt: new Date('2023-09-01').toISOString(), status: CourseEnrollmentStatus.ENROLLED },
        { courseId: 'crs3', enrolledAt: new Date('2023-09-01').toISOString(), status: CourseEnrollmentStatus.COMPLETED }
    ],
    address: '456 Oak Avenue, New York, NY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  { 
    id: 's3', 
    studentId: 'S2022001', 
    name: 'Charlie Brown', 
    fatherName: 'Charles Brown',
    dob: '2002-11-30',
    gender: Gender.MALE,
    email: 'charlie@test.com', 
    phone: '123-456-7892', 
    photoUrl: 'https://i.pravatar.cc/150?u=charlie', 
    campusId: 'c2', 
    batch: '2022', 
    status: StudentStatus.GRADUATED, 
    courses: [
        { courseId: 'crs2', enrolledAt: new Date('2022-09-01').toISOString(), status: CourseEnrollmentStatus.COMPLETED }
    ],
    address: '789 Pine Lane, Los Angeles, CA',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let teachers: Teacher[] = [
    { id: 't1', name: 'Dr. Alan Turing', email: 'alan@test.com', phone: '987-654-3210', photoUrl: 'https://i.pravatar.cc/150?u=alan', campusId: 'c1', assignedCourseIds: ['crs1', 'crs3'] },
    { id: 't2', name: 'Dr. Ada Lovelace', email: 'ada@test.com', phone: '987-654-3211', photoUrl: 'https://i.pravatar.cc/150?u=ada', campusId: 'c2', assignedCourseIds: ['crs2'] },
];

let attendanceRecords: AttendanceRecord[] = [
    { id: 'att1', studentId: 's1', courseId: 'crs1', date: '2024-05-01', status: AttendanceStatus.PRESENT },
    { id: 'att2', studentId: 's1', courseId: 'crs1', date: '2024-05-02', status: AttendanceStatus.PRESENT },
    { id: 'att3', studentId: 's1', courseId: 'crs1', date: '2024-05-03', status: AttendanceStatus.ABSENT },
    { id: 'att4', studentId: 's2', courseId: 'crs1', date: '2024-05-01', status: AttendanceStatus.PRESENT },
];

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const mockApi = {
  login: async (email: string, pass: string): Promise<User | null> => {
    await delay(500);
    if (pass === 'password') {
      const user = users.find(u => u.email === email);
      return user || null;
    }
    return null;
  },

  getDashboardMetrics: async (user: User) => {
    await delay(500);
    if (user.role === Role.SUPER_ADMIN) {
      return {
        totalStudents: students.length,
        totalCourses: courses.length,
        totalCampuses: campuses.length,
        totalTeachers: teachers.length,
      };
    }
    if (user.role === Role.CAMPUS_MANAGER && user.campusId) {
      const campusCourses = courses.filter(c => c.campusIds.includes(user.campusId!));
      return {
        totalStudents: students.filter(s => s.campusId === user.campusId).length,
        totalCourses: campusCourses.length,
        totalTeachers: teachers.filter(t => t.campusId === user.campusId).length,
      };
    }
    return {};
  },

  getStudents: async (campusId?: string): Promise<Student[]> => {
    await delay(500);
    if (campusId) {
        return students.filter(s => s.campusId === campusId);
    }
    return students;
  },
  
  getStudentById: async (id: string) => {
    await delay(300);
    const student = students.find(s => s.id === id);
    if (!student) return null;

    const campus = campuses.find(c => c.id === student.campusId);
    
    const enrolledCourses = student.courses.map(sc => {
        const courseInfo = courses.find(c => c.id === sc.courseId);
        return { ...sc, ...courseInfo };
    });
    
    return { ...student, campus, enrolledCourses };
  },

  addStudent: async (studentData: Omit<Student, 'id' | 'studentId' | 'createdAt' | 'updatedAt'>): Promise<Student> => {
    await delay(500);
    const now = new Date().toISOString();
    const newStudent: Student = {
        ...studentData,
        id: `s${students.length + 1}`,
        studentId: `S${studentData.batch}${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`,
        photoUrl: studentData.photoUrl || `https://i.pravatar.cc/150?u=${studentData.email}`,
        createdAt: now,
        updatedAt: now,
    };
    students.push(newStudent);
    return newStudent;
  },

  updateStudent: async (id: string, studentData: Partial<Omit<Student, 'id' | 'createdAt'>>): Promise<Student> => {
    await delay(500);
    const index = students.findIndex(s => s.id === id);
    if (index > -1) {
        students[index] = { 
            ...students[index], 
            ...studentData,
            updatedAt: new Date().toISOString()
        };
        return students[index];
    }
    throw new Error('Student not found');
  },

  deleteStudent: async (id: string): Promise<void> => {
    await delay(500);
    students = students.filter(s => s.id !== id);
  },

  getTeachers: async (campusId?: string): Promise<Teacher[]> => {
    await delay(500);
    if (campusId) {
        return teachers.filter(t => t.campusId === campusId);
    }
    return teachers;
  },

  addTeacher: async (teacherData: Omit<Teacher, 'id'>): Promise<Teacher> => {
    await delay(500);
    const newTeacher: Teacher = {
        ...teacherData,
        id: `t${teachers.length + 1}`,
        photoUrl: teacherData.photoUrl || `https://i.pravatar.cc/150?u=${teacherData.email}`
    };
    teachers.push(newTeacher);
    return newTeacher;
  },

  updateTeacher: async (id: string, teacherData: Partial<Teacher>): Promise<Teacher> => {
    await delay(500);
    const index = teachers.findIndex(t => t.id === id);
    if (index > -1) {
        teachers[index] = { ...teachers[index], ...teacherData };
        return teachers[index];
    }
    throw new Error('Teacher not found');
  },

  deleteTeacher: async (id: string): Promise<void> => {
    await delay(500);
    teachers = teachers.filter(t => t.id !== id);
  },

  getCourses: async (campusId?: string): Promise<Course[]> => {
    await delay(500);
    if (campusId) {
        return courses.filter(c => c.campusIds.includes(campusId));
    }
    return courses;
  },

  addCourse: async (courseData: Omit<Course, 'id'>): Promise<Course> => {
    await delay(500);
    const newCourse: Course = {
        ...courseData,
        id: `crs${courses.length + 1}`,
    };
    courses.push(newCourse);
    return newCourse;
  },

  updateCourse: async (id: string, courseData: Partial<Course>): Promise<Course> => {
    await delay(500);
    const index = courses.findIndex(c => c.id === id);
    if (index > -1) {
        courses[index] = { ...courses[index], ...courseData };
        return courses[index];
    }
    throw new Error('Course not found');
  },

  deleteCourse: async (id: string): Promise<void> => {
    await delay(500);
    courses = courses.filter(c => c.id !== id);
  },

  getCampuses: async (): Promise<Campus[]> => {
    await delay(500);
    return campuses;
  },

  addCampus: async (campusData: Omit<Campus, 'id'>): Promise<Campus> => {
    await delay(500);
    const newCampus: Campus = {
        ...campusData,
        id: `c${campuses.length + 1}`,
    };
    campuses.push(newCampus);
    if (newCampus.managerUid) {
      const managerIndex = users.findIndex(u => u.id === newCampus.managerUid);
      if (managerIndex > -1) {
        users[managerIndex].campusId = newCampus.id;
      }
    }
    return newCampus;
  },

  updateCampus: async (id: string, campusData: Partial<Campus>): Promise<Campus> => {
    await delay(500);
    const index = campuses.findIndex(c => c.id === id);
    if (index > -1) {
        const oldCampus = { ...campuses[index] };
        const newCampus = { ...oldCampus, ...campusData };
        campuses[index] = newCampus;

        if (oldCampus.managerUid !== newCampus.managerUid) {
            if (oldCampus.managerUid) {
                const oldManagerIndex = users.findIndex(u => u.id === oldCampus.managerUid);
                if (oldManagerIndex > -1) {
                    users[oldManagerIndex].campusId = undefined;
                }
            }
            if (newCampus.managerUid) {
                const newManagerIndex = users.findIndex(u => u.id === newCampus.managerUid);
                if (newManagerIndex > -1) {
                    users[newManagerIndex].campusId = newCampus.id;
                }
            }
        }
        return newCampus;
    }
    throw new Error('Campus not found');
  },

  deleteCampus: async (id: string): Promise<void> => {
    await delay(500);
    const campusToDelete = campuses.find(c => c.id === id);
    if (campusToDelete?.managerUid) {
        const managerIndex = users.findIndex(u => u.id === campusToDelete.managerUid);
        if (managerIndex > -1) {
            users[managerIndex].campusId = undefined;
        }
    }
    campuses = campuses.filter(c => c.id !== id);
  },

  getUsersByRole: async (role: Role): Promise<User[]> => {
    await delay(200);
    return users.filter(u => u.role === role);
  },
  
  getAllUsers: async (): Promise<User[]> => {
    await delay(300);
    return users;
  },

  getAttendanceForStudent: async (studentId: string): Promise<AttendanceRecord[]> => {
    await delay(400);
    return attendanceRecords.filter(rec => rec.studentId === studentId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  addAttendanceRecord: async (recordData: Omit<AttendanceRecord, 'id'>): Promise<AttendanceRecord> => {
    await delay(500);
    const newRecord: AttendanceRecord = {
        ...recordData,
        id: `att${attendanceRecords.length + 1}`,
    };
    attendanceRecords.push(newRecord);
    return newRecord;
  },

  studentEnrollCourse: async (studentId: string, courseId: string): Promise<Student> => {
    await delay(500);
    const studentIndex = students.findIndex(s => s.id === studentId);
    if (studentIndex === -1) {
        throw new Error('Student not found');
    }

    const student = students[studentIndex];
    const isEnrolled = student.courses.some(c => c.courseId === courseId);
    if (isEnrolled) {
        // This case should ideally not be hit if UI is correct, but good to have.
        console.warn('Student already enrolled in this course');
        return student;
    }

    const course = courses.find(c => c.id === courseId);
    if (!course) {
        throw new Error('Course not found');
    }
    if (!course.campusIds.includes(student.campusId)) {
        throw new Error('Course not available at student campus');
    }

    student.courses.push({
        courseId: courseId,
        enrolledAt: new Date().toISOString(),
        status: CourseEnrollmentStatus.ENROLLED
    });
    student.updatedAt = new Date().toISOString();
    students[studentIndex] = student;

    return student;
  },
};