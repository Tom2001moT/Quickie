import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Fish, CheckCircle2 } from 'lucide-react';
import { auth } from '../services/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (role: UserRole) => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (result.user.email) {
        await login(
          result.user.uid,
          result.user.email,
          role,
          result.user.displayName || undefined,
          result.user.photoURL || undefined
        );

        if (role === UserRole.ADMIN) {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }
    } catch (error: any) {
      console.error("Login failed", error);
      if (error.message && error.message.includes("Access Denied")) {
        alert(error.message);
      } else {
        alert("Login failed. Please check the console or ensure your Firebase project is configured for Google Auth.");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Side - Brand */}
      <div className="md:w-1/2 bg-emerald-600 flex flex-col justify-center p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          {/* Abstract Pattern */}
          <svg width="100%" height="100%">
            <pattern id="fish-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="2" fill="currentColor" />
            </pattern>
            <rect x="0" y="0" width="100%" height="100%" fill="url(#fish-pattern)" />
          </svg>
        </div>

        <div className="z-10">
          <img src="/logo.png" alt="Fresh to Cook" className="w-64 h-auto mb-8 object-contain bg-white/10 rounded-xl p-4 backdrop-blur-sm" />
          <p className="text-xl text-emerald-100 font-light mb-8">Premium Fish & Chicken delivered straight to your kitchen.</p>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-amber-300 h-6 w-6" />
              <span className="text-lg">Farm Fresh Quality</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-amber-300 h-6 w-6" />
              <span className="text-lg">Chemical Free Processing</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-amber-300 h-6 w-6" />
              <span className="text-lg">Express Delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Forms */}
      <div className="md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
            <p className="mt-2 text-gray-600">Please sign in to continue</p>
          </div>

          <div className="space-y-4 mt-8">
            <button
              onClick={() => handleLogin(UserRole.CUSTOMER)}
              className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold py-3 px-4 rounded-xl shadow-sm transition-all duration-200"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="h-6 w-6" alt="Google" />
              Sign in as Customer
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Staff Access</span>
              </div>
            </div>

            <button
              onClick={() => handleLogin(UserRole.ADMIN)}
              className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white hover:bg-gray-800 font-semibold py-3 px-4 rounded-xl shadow-lg transition-all duration-200"
            >
              Sign in as Admin
            </button>
          </div>

          <p className="text-xs text-center text-gray-400 mt-6">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};