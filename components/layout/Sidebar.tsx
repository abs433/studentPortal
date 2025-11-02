import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Book, Building, Settings, Briefcase, User as UserIcon } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { Role } from '../../types';

const Sidebar: React.FC = () => {
  const { user } = useContext(AuthContext);

  const navItems = [
    // Admin & Manager
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [Role.SUPER_ADMIN, Role.CAMPUS_MANAGER] },
    { to: '/students', label: 'Students', icon: Users, roles: [Role.SUPER_ADMIN, Role.CAMPUS_MANAGER] },
    { to: '/teachers', label: 'Teachers', icon: Briefcase, roles: [Role.SUPER_ADMIN, Role.CAMPUS_MANAGER] },
    { to: '/courses', label: 'Courses', icon: Book, roles: [Role.SUPER_ADMIN, Role.CAMPUS_MANAGER] },
    { to: '/campuses', label: 'Campuses', icon: Building, roles: [Role.SUPER_ADMIN] },
    
    // Student
    { to: '/dashboard', label: 'My Profile', icon: UserIcon, roles: [Role.STUDENT] },
    
    // Common
    { to: '/settings', label: 'Settings', icon: Settings, roles: [Role.SUPER_ADMIN, Role.CAMPUS_MANAGER, Role.STUDENT] },
  ];

  const filteredNavItems = user ? navItems.filter(item => item.roles.includes(user.role)) : [];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-900 border-r dark:border-gray-700">
      <div className="flex items-center justify-center h-16 border-b dark:border-gray-700">
        <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">Student Portal</h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {filteredNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to + label}
            to={to}
            className={({ isActive }) =>
              `flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-primary-500 text-white dark:bg-primary-600'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`
            }
          >
            <Icon className="w-5 h-5 mr-3" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;