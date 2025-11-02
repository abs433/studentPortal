

export enum Role {
  SUPER_ADMIN = 'Super Admin',
  CAMPUS_MANAGER = 'Campus Manager',
  STUDENT = 'Student',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  campusId?: string; // Only for Campus Manager
  studentId?: string; // Only for Student
  createdAt: string; // ISO date string
}

export interface Campus {
  id: string;
  name: string;
  location: string;
  managerUid?: string; // ID of the user who is the manager
}

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  duration: string; // e.g., "6 Months"
  fee: number;
  campusIds: string[]; // which campuses offer this course
}

export enum StudentStatus {
    ACTIVE = 'Active',
    INACTIVE = 'Inactive',
    GRADUATED = 'Graduated'
}

export enum Gender {
    MALE = 'Male',
    FEMALE = 'Female',
    OTHER = 'Other',
}

export enum CourseEnrollmentStatus {
    ENROLLED = 'Enrolled',
    COMPLETED = 'Completed',
    DROPPED = 'Dropped',
}

export interface StudentCourse {
    courseId: string;
    enrolledAt: string; // ISO date string
    status: CourseEnrollmentStatus;
}

export interface Student {
  id: string; // auto
  uid?: string; // optional, links to auth user
  studentId: string; // custom readable ID, e.g. STU2025-001
  name: string;
  fatherName: string;
  dob: string; // date of birth, YYYY-MM-DD
  gender: Gender;
  phone: string;
  email: string;
  photoUrl: string; // storage
  campusId: string;
  courses: StudentCourse[];
  batch: string;
  address: string;
  status: StudentStatus; // active | inactive | graduated
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}


export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  photoUrl: string;
  campusId: string;
  assignedCourseIds: string[];
}


export interface AttendanceSummary {
    courseId: string;
    present: number;
    absent: number;
    totalClasses: number;
}

export enum AttendanceStatus {
    PRESENT = 'Present',
    ABSENT = 'Absent',
}

export interface AttendanceRecord {
    id: string;
    studentId: string;
    courseId: string;
    date: string; // YYYY-MM-DD
    status: AttendanceStatus;
}