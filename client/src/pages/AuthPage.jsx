import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser } from '../store/slices/authSlice';
import { Navigate } from 'react-router';

const AuthPage = () => {
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [isLogin, setIsLogin] = useState(true);
  const dispatch = useDispatch();

  // Get auth state from Redux
  const { user, loading } = useSelector((state) => state.auth);
  console.log(user);

  // LOGIN
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast.error('Please fill in all fields');
      return;
    }
    dispatch(loginUser(loginData));
  };

  // REGISTER
  const handleRegister = (e) => {
    e.preventDefault();
    if (!registerData.name || !registerData.email || !registerData.password) {
      toast.error('Please fill in all fields');
      return;
    }
    dispatch(registerUser(registerData));
  };

  // Clear form data when switching forms
  const switchToLogin = () => {
    setIsLogin(true);
    setRegisterData({ name: '', email: '', password: '' });
  };

  const switchToRegister = () => {
    setIsLogin(false);
    setLoginData({ email: '', password: '' });
  };

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="flex flex-col lg:flex-row w-full max-w-6xl bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* LOGIN FORM */}
        <div
          className={`flex-1 p-6 lg:p-10 transition-all duration-300 ${
            isLogin ? 'block' : 'hidden lg:block'
          }`}
        >
          <h2 className="text-2xl lg:text-3xl font-semibold text-gray-800 mb-1">
            Login
          </h2>
          <div className="h-0.5 w-20 bg-yellow-400 mb-6"></div>
          <p className="mb-6 text-gray-600">
            Welcome back! Sign in to your account.
          </p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email address *
              </label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) =>
                  setLoginData({ ...loginData, email: e.target.value })
                }
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50 disabled:opacity-50"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-50 disabled:opacity-50"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" className="rounded" /> Remember me
              </label>
              <a
                href="/forget-password"
                className="text-gray-500 hover:underline"
              >
                Lost your password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gray-800 text-white hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          {/* Switch to Register - Show on mobile when login is active */}
          <div className="mt-6 lg:hidden text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={switchToRegister}
                className="text-yellow-600 hover:text-yellow-700 font-medium underline"
              >
                Register here
              </button>
            </p>
          </div>
        </div>

        {/* DIVIDER - Hidden on mobile */}
        <div className="hidden lg:block w-px bg-gray-200"></div>

        {/* REGISTER FORM */}
        <div
          className={`flex-1 p-6 lg:p-10 transition-all duration-300 ${
            !isLogin ? 'block' : 'hidden lg:block'
          }`}
        >
          <h2 className="text-2xl lg:text-3xl font-semibold text-gray-800 mb-1">
            Register
          </h2>
          <div className="h-0.5 w-24 bg-yellow-400 mb-6"></div>
          <p className="mb-6 text-gray-600">
            Create a new account today to reap the benefits of a personalized
            shopping experience.
          </p>

          <form onSubmit={handleRegister} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={registerData.name}
                onChange={(e) =>
                  setRegisterData({ ...registerData, name: e.target.value })
                }
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email address *
              </label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) =>
                  setRegisterData({ ...registerData, email: e.target.value })
                }
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                value={registerData.password}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    password: e.target.value,
                  })
                }
                required
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50"
                placeholder="Create a password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gray-800 text-white hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>

          <ul className="list-disc list-inside mt-6 text-gray-600 space-y-1 text-sm">
            <li>Speed your way through checkout</li>
            <li>Track your orders easily</li>
            <li>Keep a record of all your purchases</li>
          </ul>

          {/* Switch to Login - Show on mobile when register is active */}
          <div className="mt-6 lg:hidden text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <button
                onClick={switchToLogin}
                className="text-yellow-600 hover:text-yellow-700 font-medium underline"
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
