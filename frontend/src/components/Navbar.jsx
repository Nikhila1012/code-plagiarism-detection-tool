import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path 
      ? "text-blue-600 font-semibold" 
      : "text-gray-600 hover:text-blue-500";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <span>Plagiarism Detector</span>
        </Link>
        <nav className="flex space-x-6">
          <Link to="/" className={isActive('/')}>Home</Link>
          <Link to="/upload" className={isActive('/upload')}>Upload</Link>
          <Link to="/history" className={isActive('/history')}>History</Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
