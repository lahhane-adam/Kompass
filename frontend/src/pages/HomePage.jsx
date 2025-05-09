import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Button from '../components/Button';
import Logo from '../components/Logo';

function HomePage() {
  const { continueAsGuest } = useAppContext();
  const [animateIn, setAnimateIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setAnimateIn(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleGuestClick = () => {
    continueAsGuest();
    navigate('/map');
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-lime-50 to-lime-100 p-4 md:p-8">
      <div className="absolute left-4 top-4 md:left-8 md:top-8">
        <Logo size="medium" />
      </div>

      <div className="grid min-h-[calc(100vh-2rem)] grid-cols-1 items-center md:grid-cols-2 md:gap-12">
        <div
          className={`max-w-xl transition-all duration-1000 ${
            animateIn ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <h1 className="mb-2 text-4xl font-bold text-slate-900 md:text-5xl lg:text-6xl">
            Find Your Way,
          </h1>
          <h2 className="mb-6 text-4xl font-bold text-lime-600 md:text-5xl lg:text-6xl">
            Find Your Place
          </h2>
          <p className="mb-8 text-lg text-slate-700">
            Where Every Corner Connects Friends, Spaces, and Dreams
          </p>

          <div className="flex flex-col space-y-3 sm:flex-row sm:space-x-4 sm:space-y-0">
            <Button onClick={handleLoginClick} size="lg">
              Login
            </Button>
            <Button onClick={handleGuestClick} variant="outline" size="lg">
              Continue as Guest
            </Button>
          </div>
        </div>

        <div
          className={`hidden justify-center transition-all duration-1000 md:flex ${
            animateIn ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
          }`}
        >
          <img
            src="/path1.svg"
            alt="Campus Navigation Graphic"
            className="h-auto max-w-full rounded-lg object-cover shadow-2xl"
            style={{ maxHeight: '80vh' }}
          />
        </div>
      </div>
    </div>
  );
}

export default HomePage;
