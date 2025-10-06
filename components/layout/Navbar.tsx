
import React from 'react';
import { NavLink } from 'react-router-dom';
import { DashboardIcon } from '../icons/DashboardIcon';
import { StudentsIcon } from '../icons/StudentsIcon';
import { CoursesIcon } from '../icons/CoursesIcon';
import { ReportsIcon } from '../icons/ReportsIcon';
import { SettingsIcon } from '../icons/SettingsIcon';

const navItems = [
  { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/students', label: 'Students', icon: <StudentsIcon /> },
  { path: '/courses', label: 'Courses', icon: <CoursesIcon /> },
  { path: '/reports', label: 'Reports', icon: <ReportsIcon /> },
  { path: '/settings', label: 'Settings', icon: <SettingsIcon /> },
];

export const Navbar: React.FC = () => {
  const activeLinkClass = "bg-green-700 text-white";
  const inactiveLinkClass = "text-gray-300 hover:bg-green-600 hover:text-white";

  return (
    <nav className="bg-secondary p-2 md:p-4">
      <ul className="flex justify-center space-x-2 md:space-x-4">
        {navItems.map(item => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${isActive ? activeLinkClass : inactiveLinkClass}`
              }
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
