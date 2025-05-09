import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import Logo from '../components/Logo';
import Input from '../components/Input';
import Button from '../components/Button';

function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, fullName })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Signup failed');
      }

      // Redirect to schedule setup page or map
      navigate('/map');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <PageTransition>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
        <Logo />
        <div className="w-full max-w-sm mt-8">
          <h2 className="text-2xl font-semibold text-gray-800 text-center">Create an Account</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSignup}>
            <Input
              label="Full Name"
              type="text"
              name="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">Sign Up</Button>
          </form>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <p className="text-sm text-center text-gray-600 mt-4">
            Already have an account?
            <Link to="/login" className="text-blue-600 hover:underline ml-1">Login</Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

export default SignupPage;
