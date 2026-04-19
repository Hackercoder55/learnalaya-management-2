import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight, Phone, MessageSquare } from 'lucide-react';

type LoginMode = 'otp_request' | 'otp_verify' | 'management';

export default function Login() {
  const [mode, setMode] = useState<LoginMode>('otp_request');
  
  // OTP State
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  
  // Management State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // General State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/request-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phone })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || "Failed to request OTP");
      }

      setMode('otp_verify');
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/verify-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phone, otp })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || "Invalid OTP");
      }

      // We have the dummy email and temporary password from the bot
      // Now we sign in to Supabase securely
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.temporary_password,
      });

      if (signInError) {
        throw new Error(signInError.message);
      }

      // Redirect based on role
      if (data.role === 'parent') {
        navigate('/parent-dashboard');
      } else {
        navigate('/dashboard');
      }

    } catch (err: any) {
      setError(err.message || "Invalid OTP or unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleManagementLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
    } else {
      navigate('/dashboard');
    }
    
    setLoading(false);
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="text-center">
        <h2 className="mt-6 text-3xl font-extrabold text-neutral-900 dark:text-white">
          {mode === 'management' ? 'Management Login' : 'Welcome to Learnalaya'}
        </h2>
        <p className="mt-2 text-sm text-neutral-400 dark:text-neutral-400">
          {mode === 'management' 
            ? 'Access your administrative dashboard'
            : mode === 'otp_request'
              ? 'Enter your registered phone number to receive a login code'
              : `We sent a code to ${phone}`
          }
        </p>
      </div>

      {mode === 'otp_request' && (
        <form className="mt-8 space-y-6" onSubmit={handleRequestOTP}>
          <div>
            <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300">
              Phone Number
            </label>
            <div className="mt-2 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Phone className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
              </div>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="block w-full pl-10 bg-white dark:bg-neutral-900/50 border border-neutral-300 dark:border-neutral-700 rounded-lg py-3 px-4 text-neutral-900 dark:text-white placeholder-neutral-500 focus:ring-violet-500 focus:border-violet-500 transition-colors sm:text-sm"
                placeholder="+919876543210"
              />
            </div>
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">Includes country code (e.g., +91)</p>
          </div>

          {error && (
            <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-neutral-900 dark:text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 focus:ring-offset-neutral-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all group"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span className="flex items-center">
                Send OTP
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </span>
            )}
          </button>
        </form>
      )}

      {mode === 'otp_verify' && (
        <form className="mt-8 space-y-6" onSubmit={handleVerifyOTP}>
          <div>
            <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300">
              6-Digit OTP
            </label>
            <div className="mt-2 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MessageSquare className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
              </div>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="block w-full pl-10 bg-white dark:bg-neutral-900/50 border border-neutral-300 dark:border-neutral-700 rounded-lg py-3 px-4 text-neutral-900 dark:text-white placeholder-neutral-500 focus:ring-violet-500 focus:border-violet-500 transition-colors text-center text-2xl tracking-widest sm:text-lg"
                placeholder="000000"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-neutral-900 dark:text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 focus:ring-offset-neutral-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              'Verify & Login'
            )}
          </button>
          
          <div className="text-center">
            <button 
              type="button"
              onClick={() => {
                setMode('otp_request');
                setOtp('');
                setError(null);
              }}
              className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              Change Phone Number
            </button>
          </div>
        </form>
      )}

      {mode === 'management' && (
        <form className="mt-8 space-y-6" onSubmit={handleManagementLogin}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300">
                Email address
              </label>
              <div className="mt-2 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 bg-white dark:bg-neutral-900/50 border border-neutral-300 dark:border-neutral-700 rounded-lg py-3 px-4 text-neutral-900 dark:text-white placeholder-neutral-500 focus:ring-violet-500 focus:border-violet-500 transition-colors sm:text-sm"
                  placeholder="admin@learnalya.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-600 dark:text-neutral-300">
                Password
              </label>
              <div className="mt-2 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 bg-white dark:bg-neutral-900/50 border border-neutral-300 dark:border-neutral-700 rounded-lg py-3 px-4 text-neutral-900 dark:text-white placeholder-neutral-500 focus:ring-violet-500 focus:border-violet-500 transition-colors sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-neutral-900 dark:text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 focus:ring-offset-neutral-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Login to Dashboard'}
          </button>
        </form>
      )}

      {/* Toggle Mode */}
      <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 text-center">
        {mode === 'management' ? (
          <button 
            onClick={() => setMode('otp_request')}
            className="text-sm text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white transition-colors"
          >
            Are you a Teacher or Parent? Login with Phone
          </button>
        ) : (
          <button 
            onClick={() => setMode('management')}
            className="text-sm text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white transition-colors"
          >
            Management Login
          </button>
        )}
      </div>

    </div>
  );
}
