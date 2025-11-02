import React from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, Building, Award, ClipboardCheck } from 'lucide-react';

const FeatureCard: React.FC<{ icon: React.ElementType; title: string; description: string }> = ({ icon: Icon, title, description }) => (
  <div className="flex flex-col items-center text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
    <div className="p-4 bg-primary-100 dark:bg-primary-900/50 rounded-full mb-4">
      <Icon className="w-8 h-8 text-primary-600 dark:text-primary-300" />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400">{description}</p>
  </div>
);

const LandingPage: React.FC = () => {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen text-gray-800 dark:text-gray-200">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">Student Portal</h1>
          <Link to="/login" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition-colors">
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center text-center bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2070&auto=format&fit=crop')" }}>
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 p-4">
          <h2 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4">
            The Future of Student Management
          </h2>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto mb-8">
            Streamline campus operations, empower students, and manage your institution with ease. All in one place.
          </p>
          <Link to="/login" className="px-10 py-4 bg-primary-600 text-white text-lg font-bold rounded-full shadow-lg hover:bg-primary-700 transition-transform transform hover:scale-105">
            Get Started
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-gray-800">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">Why Choose Our Portal?</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">A comprehensive solution for modern educational institutions.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Users}
              title="Student Management"
              description="Easily add, edit, and track student records with detailed profiles and status updates."
            />
            <FeatureCard
              icon={BookOpen}
              title="Course Catalogs"
              description="Manage courses, assign them to campuses, and allow students to self-enroll where applicable."
            />
            <FeatureCard
              icon={Building}
              title="Multi-Campus Support"
              description="Oversee multiple campus locations with role-based access for managers and administrators."
            />
            <FeatureCard
              icon={Award}
              title="ID Card Generation"
              description="Dynamically generate and download professional student ID cards with photos and QR codes."
            />
            <FeatureCard
              icon={ClipboardCheck}
              title="Attendance Tracking"
              description="Monitor student attendance by course and date, ensuring accurate academic records."
            />
            <FeatureCard
              icon={Users}
              title="Role-Based Access"
              description="Secure and specific access levels for Admins, Campus Managers, and Students."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 dark:bg-gray-900 py-6">
        <div className="container mx-auto text-center text-gray-600 dark:text-gray-400">
          <p>&copy; {new Date().getFullYear()} Yeh Student Portal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;