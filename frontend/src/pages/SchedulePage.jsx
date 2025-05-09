import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import SmartScheduler from '../components/SmartScheduler';
import Logo from '../components/Logo';

const SchedulePage = () => {
  const navigate = useNavigate();

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 px-4 py-8 relative">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg p-6 md:p-10">
          <div className="text-center mb-6">
            <Logo size="large" />
            <h1 className="text-3xl font-bold text-gray-800 mt-4">
              Build Your Smart Weekly Schedule
            </h1>
            <p className="text-md text-gray-600 mt-2">
              Let our AI assistant design your ideal routine based on your goals, habits, and campus life.
            </p>
          </div>

          <SmartScheduler />
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/map')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full shadow-lg transition"
          >
            Go to Map
          </button>
        </div>
      </div>
    </PageTransition>
  );
};

export default SchedulePage;
