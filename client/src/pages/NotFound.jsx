import React from 'react';
import { Link } from 'react-router';

const NotFound = () => {
  return (
    <main className="min-h-screen bg-gradient-to-br from-white to-yellow-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center">
        {/* 404 Number */}
        <div className="relative mb-6">
          <h1 className="text-8xl sm:text-9xl font-bold text-yellow-400 opacity-90">
            404
          </h1>
          <div className="absolute -inset-4 bg-yellow-200 rounded-full blur-lg opacity-30"></div>
        </div>

        {/* Main Message */}
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
          Page Not Found
        </h2>

        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-6 py-3 bg-yellow-400 text-white rounded-full font-medium hover:bg-yellow-500 transition-colors duration-300 shadow-sm text-center"
          >
            Return to Homepage
          </Link>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-white text-yellow-600 border-2 border-yellow-400 rounded-full font-medium hover:bg-yellow-50 transition-colors duration-300 shadow-sm"
          >
            Go Back
          </button>
        </div>

        {/* Decorative Elements */}
        <div className="mt-12 flex justify-center space-x-4">
          <div className="w-10 h-10 bg-yellow-100 rounded-lg"></div>
          <div className="w-8 h-8 bg-yellow-200 rounded-lg"></div>
          <div className="w-6 h-6 bg-yellow-300 rounded-full"></div>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
