import { useState } from 'react';

interface AuthPagesProps {
  mode: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: (user: { name: string; email: string }) => void;
  onSwitchMode: () => void;
}

export function AuthPages({ mode, onClose, onSuccess, onSwitchMode }: AuthPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (mode === 'signup') {
      if (!name) {
        setError('Please enter your name');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setLoading(true);

    // Simulate authentication (in real app, call API)
    setTimeout(() => {
      // Save user to localStorage
      const user = { 
        name: mode === 'signup' ? name : email.split('@')[0], 
        email 
      };
      localStorage.setItem('edumonde_user', JSON.stringify(user));
      onSuccess(user);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#32b5f7] to-[#00d4aa] p-6 text-white">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <i className="fa-solid fa-xmark" />
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <i className="fa-solid fa-graduation-cap text-2xl" />
            <span className="font-bold text-xl">EduMonde</span>
          </div>
          
          <h2 className="text-2xl font-bold">
            {mode === 'signin' ? 'Welcome Back!' : 'Join EduMonde'}
          </h2>
          <p className="text-white/80 text-sm mt-1">
            {mode === 'signin' 
              ? 'Sign in to continue your learning journey' 
              : 'Create your account and discover your path'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <i className="fa-solid fa-circle-exclamation" />
              {error}
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <i className="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#32b5f7] focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <i className="fa-solid fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#32b5f7] focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signin' ? 'Enter your password' : 'Create a password'}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#32b5f7] focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#32b5f7] focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          )}

          {mode === 'signin' && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-gray-300 text-[#32b5f7] focus:ring-[#32b5f7]" />
                <span className="text-gray-600">Remember me</span>
              </label>
              <button type="button" className="text-[#32b5f7] hover:underline">
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#32b5f7] to-[#00d4aa] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            {loading ? (
              <>
                <i className="fa-solid fa-spinner animate-spin" />
                {mode === 'signin' ? 'Signing in...' : 'Creating account...'}
              </>
            ) : (
              <>
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
                <i className="fa-solid fa-arrow-right" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or continue with</span>
            </div>
          </div>

          {/* Social buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              className="flex items-center justify-center py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <i className="fa-brands fa-google text-lg text-gray-600" />
            </button>
            <button
              type="button"
              className="flex items-center justify-center py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <i className="fa-brands fa-linkedin text-lg text-[#0077b5]" />
            </button>
            <button
              type="button"
              className="flex items-center justify-center py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <i className="fa-brands fa-github text-lg text-gray-800" />
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 text-center text-sm">
          {mode === 'signin' ? (
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button onClick={onSwitchMode} className="text-[#32b5f7] font-semibold hover:underline">
                Sign up for free
              </button>
            </p>
          ) : (
            <p className="text-gray-600">
              Already have an account?{' '}
              <button onClick={onSwitchMode} className="text-[#32b5f7] font-semibold hover:underline">
                Sign in
              </button>
            </p>
          )}
        </div>

        {/* Trust badges */}
        <div className="px-6 pb-4 flex items-center justify-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <i className="fa-solid fa-shield-halved" />
            Secure
          </span>
          <span className="flex items-center gap-1">
            <i className="fa-solid fa-lock" />
            Encrypted
          </span>
          <span className="flex items-center gap-1">
            <i className="fa-solid fa-user-shield" />
            Private
          </span>
        </div>
      </div>
    </div>
  );
}
