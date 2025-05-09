import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import Logo from '../components/Logo';
import Input from '../components/Input';
import Button from '../components/Button';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) throw new Error('Invalid credentials');

    const data = await response.json();
    localStorage.setItem('token', data.token); // 🛑 This line is critical
    navigate('/schedule');
  } catch (err) {
    setError(err.message);
  }
  };

  return (
    <PageTransition>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
        <Logo />
        <div className="w-full max-w-sm mt-8">
          <h2 className="text-2xl font-semibold text-gray-800 text-center">Welcome Back</h2>
          <form className="mt-6 space-y-4" onSubmit={handleLogin}>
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
            <Button type="submit" className="w-full">Login</Button>
          </form>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <p className="text-sm text-center text-gray-600 mt-4">
            Don't have an account?
            <Link to="/signup" className="text-blue-600 hover:underline ml-1">Sign Up</Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

export default LoginPage;
