import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-4xl font-bold mb-4 text-gray-800">Advanced Code Plagiarism Detection</h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl">
        A professional academic platform to analyze source code similarity and detect potential plagiarism across multiple submissions.
      </p>
      <Link 
        to="/upload" 
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-sm transition-colors"
      >
        Start New Analysis
      </Link>
    </div>
  );
};

export default Home;
