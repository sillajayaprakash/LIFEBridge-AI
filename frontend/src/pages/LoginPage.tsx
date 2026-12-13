import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ErrorState } from '../components/StateViews';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register, error } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch {
      // Error is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1221] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-7 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
            <ShieldPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">LIFEBridge AI</h1>
            <p className="text-xs text-slate-500">Emergency Intelligence & Coordination</p>
          </div>
        </div>

        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {isRegister ? 'Register Coordinator Account' : 'Coordinator Sign In'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRegister
              ? 'Create a coordinator account to access incident triage.'
              : 'Sign in with your authorized coordinator credentials.'}
          </p>
        </div>

        {error && <ErrorState message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="coordinator@lifebridge.org"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            {submitting
              ? 'Authenticating...'
              : isRegister
              ? 'Create Coordinator Account'
              : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          {isRegister ? 'Already have an account?' : 'Need a coordinator account?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister((v) => !v)}
            className="text-blue-600 hover:text-blue-800 font-semibold"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
};
