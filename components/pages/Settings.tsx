import React, { useContext } from 'react';
import { Sun, Moon } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import UserManagement from '../settings/UserManagement';
import { Role } from '../../types';

const Settings: React.FC = () => {
  const { theme, toggleTheme, user } = useContext(AuthContext);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
        
        <h2 className="text-xl font-semibold mb-4">Appearance</h2>
        <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50">
          <p className="text-gray-600 dark:text-gray-300">
            Switch between light and dark themes for the application.
          </p>
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
          </button>
        </div>

        {user?.role === Role.SUPER_ADMIN && (
            <div className="mt-8 border-t dark:border-gray-700 pt-8">
               <h2 className="text-xl font-semibold mb-4">User Management</h2>
               <p className="text-gray-600 dark:text-gray-300 mb-2">
                    View all registered users in the system.
               </p>
               <UserManagement />
            </div>
        )}

        <div className="mt-8 border-t dark:border-gray-700 pt-8">
           <h2 className="text-xl font-semibold mb-4">Application Settings</h2>
           <p className="text-gray-600 dark:text-gray-300">
              This is a placeholder for other settings. Future options like backend selection (Firebase/Supabase), etc. will be available here.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;