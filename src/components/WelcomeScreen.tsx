import React from 'react';
import { motion } from 'framer-motion';

interface User {
  name: string;
  email: string;
}

interface WelcomeScreenProps {
  onStart: () => void;
  user?: User | null;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onSignOut?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  onStart, 
  user, 
  onOpenAuth,
  onSignOut 
}) => {
  const features = [
    {
      icon: 'fa-solid fa-brain',
      title: 'AI-Powered Matching',
      description: 'Our AI analyzes your profile to find programs that fit you perfectly'
    },
    {
      icon: 'fa-solid fa-clock',
      title: 'Save Hours of Research',
      description: 'Get personalized recommendations in minutes, not days'
    },
    {
      icon: 'fa-solid fa-chart-line',
      title: 'Track Your Path',
      description: 'Clear roadmap from where you are to where you want to be'
    }
  ];

  const domains = [
    { icon: 'fa-solid fa-code', label: 'Tech' },
    { icon: 'fa-solid fa-shield-halved', label: 'Cybersecurity' },
    { icon: 'fa-solid fa-chart-pie', label: 'Data' },
    { icon: 'fa-solid fa-bullhorn', label: 'Marketing' },
    { icon: 'fa-solid fa-briefcase', label: 'Business' },
    { icon: 'fa-solid fa-palette', label: 'Design' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f9ff] via-white to-[#e0f2fe] flex flex-col">
      {/* Header */}
      <header className="px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-10 h-10 bg-[#32b5f7] rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-graduation-cap text-white text-lg" />
            </div>
            <span className="text-xl font-bold text-gray-900">EduMonde</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">How it works</a>
            <a href="#" className="text-gray-600 hover:text-gray-900 transition-colors">Programs</a>
            
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-[#32b5f7] rounded-full flex items-center justify-center text-white font-medium">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-gray-700 font-medium">{user.name}</span>
                </div>
                <button 
                  onClick={onSignOut}
                  className="px-3 py-1.5 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <button 
                  onClick={() => onOpenAuth?.('signin')}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Sign in
                </button>
                <button 
                  onClick={() => onOpenAuth?.('signup')}
                  className="px-4 py-2 bg-[#32b5f7] rounded-lg text-white font-medium hover:bg-[#2196d9] transition-colors"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#e0f2fe] rounded-full text-[#0369a1] text-sm font-medium mb-6"
          >
            <i className="fa-solid fa-sparkles" />
            AI-Powered Student Orientation
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight"
          >
            Find Your Perfect
            <br />
            <span className="text-[#32b5f7]">Learning Path</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            Answer 10 quick questions and let our AI analyze thousands of programs
            to find the ones that match your goals, schedule, and budget.
          </motion.p>

          {/* Domain Tags */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-2 mb-10"
          >
            {domains.map((domain) => (
              <div
                key={domain.label}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-600"
              >
                <i className={`${domain.icon} text-[#32b5f7]`} />
                {domain.label}
              </div>
            ))}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-500">
              + 50 more fields
            </div>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <button
              onClick={onStart}
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#32b5f7] text-white text-lg font-semibold rounded-2xl hover:bg-[#2196d9] transition-all hover:shadow-xl hover:shadow-[#32b5f7]/30 hover:-translate-y-0.5"
            >
              Start Free Assessment
              <i className="fa-solid fa-arrow-right" />
            </button>
            <p className="mt-4 text-sm text-gray-500">
              <i className="fa-solid fa-clock mr-1.5" />
              Takes only 3-5 minutes
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
              >
                <div className="w-12 h-12 bg-[#e0f2fe] rounded-xl flex items-center justify-center mb-4 mx-auto">
                  <i className={`${feature.icon} text-[#32b5f7] text-xl`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 border-t border-gray-100">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2026 EduMonde. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-gray-700 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-700 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-700 transition-colors">Contact</a>
            <button 
              onClick={() => {
                if(confirm('Are you sure you want to reset all app data? This cannot be undone.')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="text-red-400 hover:text-red-600 transition-colors text-xs"
            >
              Reset App Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
