import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  getSettings, 
  saveSettings,
  getAIName,
  getAIPersonality,
  getCustomPrompt,
} from '../services/ai';
import { EduMondeLogo } from './EduMondeLogo';

interface Props {
  onComplete: () => void;
  onBack: () => void;
}

const PERSONALITIES = [
  { id: 'professional', label: 'Professional', icon: 'fa-solid fa-briefcase', desc: 'Formal and structured' },
  { id: 'friendly', label: 'Friendly', icon: 'fa-solid fa-heart', desc: 'Warm and encouraging' },
  { id: 'direct', label: 'Direct', icon: 'fa-solid fa-bolt', desc: 'Concise and action-focused' },
  { id: 'creative', label: 'Creative', icon: 'fa-solid fa-palette', desc: 'Uses stories and analogies' },
];

const PROMPT_TEMPLATES = [
  { id: 'mentor', label: 'Mentor', prompt: 'You are a wise mentor with years of experience in education and career guidance. You take time to understand the student deeply before offering advice. You share relevant stories and lessons from experience. You ask thoughtful follow-up questions.' },
  { id: 'coach', label: 'Coach', prompt: 'You are an energetic coach who motivates and pushes students to reach their potential. You set clear goals and milestones. You celebrate wins and address setbacks constructively. You keep students accountable.' },
  { id: 'analyst', label: 'Analyst', prompt: 'You are a data-driven analyst who bases all recommendations on evidence and research. You cite statistics and studies when relevant. You present multiple options with pros/cons analysis. You help students make informed decisions.' },
  { id: 'friend', label: 'Friend', prompt: 'You are a supportive friend who makes learning feel casual and approachable. You use simple language and relatable examples. You are patient and never judgmental. You make the journey feel less intimidating.' },
];

export function ApiKeySetup({ onComplete, onBack }: Props) {
  const [enableSearch, setEnableSearch] = useState(true);
  const [aiName, setAiName] = useState('Atlas');
  const [aiPersonality, setAiPersonality] = useState('friendly');
  const [customPrompt, setCustomPrompt] = useState('');
  const [showCustomPrompt, setShowCustomPrompt] = useState(false);

  // Load saved settings on mount
  useEffect(() => {
    const settings = getSettings();
    setEnableSearch(settings.enableSearch);
    setAiName(getAIName());
    setAiPersonality(getAIPersonality());
    setCustomPrompt(getCustomPrompt());
    if (settings.customPrompt && settings.customPrompt.length > 0) {
      setShowCustomPrompt(true);
    }
  }, []);

  const handleSubmit = () => {
    saveSettings({
      enableSearch,
      aiName: aiName.trim() || 'Atlas',
      aiPersonality,
      customPrompt,
    });
    onComplete();
  };

  const applyTemplate = (prompt: string) => {
    setCustomPrompt(prompt);
    setShowCustomPrompt(true);
  };

  const previewPersonality = PERSONALITIES.find(p => p.id === aiPersonality)?.label || 'Friendly';

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-4 border border-gray-100">
            <EduMondeLogo className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Customize Your AI Assistant</h1>
          <p className="text-gray-500">Personalize how your AI guide communicates with you</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          
          {/* AI Personalization Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-br from-[#32b5f7] to-[#2563eb] rounded-lg flex items-center justify-center">
                <EduMondeLogo className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Personalize Your AI</h2>
                <p className="text-sm text-gray-500">Give your assistant a name and style</p>
              </div>
            </div>

            {/* AI Name */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Name
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <EduMondeLogo className="w-4 h-4 opacity-50" />
                </div>
                <input
                  type="text"
                  value={aiName}
                  onChange={(e) => setAiName(e.target.value)}
                  placeholder="Atlas"
                  maxLength={20}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#32b5f7] focus:border-[#32b5f7] outline-none transition-all text-gray-900"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">This is how your AI will introduce itself</p>
            </div>

            {/* Personality */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Personality
              </label>
              <div className="grid grid-cols-2 gap-3">
                {PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setAiPersonality(p.id)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      aiPersonality === p.id
                        ? 'border-[#32b5f7] bg-blue-50'
                        : 'border-gray-100 hover:border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <i className={`${p.icon} text-sm ${aiPersonality === p.id ? 'text-[#32b5f7]' : 'text-gray-400'}`} />
                      <span className={`font-medium text-sm ${aiPersonality === p.id ? 'text-[#32b5f7]' : 'text-gray-700'}`}>
                        {p.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Instructions Toggle */}
            <div className="border-t border-gray-100 pt-6">
              <button
                onClick={() => setShowCustomPrompt(!showCustomPrompt)}
                className="flex items-center justify-between w-full text-left"
              >
                <div>
                  <span className="font-medium text-gray-900">Custom Instructions</span>
                  <span className="text-xs text-gray-400 ml-2">(Advanced)</span>
                </div>
                <i className={`fa-solid fa-chevron-${showCustomPrompt ? 'up' : 'down'} text-gray-400`} />
              </button>

              {showCustomPrompt && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4"
                >
                  {/* Quick Templates */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {PROMPT_TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => applyTemplate(t.prompt)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-colors"
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Write custom instructions for your AI assistant..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#32b5f7] focus:border-[#32b5f7] outline-none transition-all text-gray-900 text-sm resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Tip: Describe how you want the AI to behave, what to focus on, and what to avoid.
                  </p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Web Research Toggle */}
          <div className="mb-8 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                  <i className="fa-solid fa-globe text-[#32b5f7]" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Web Research</h3>
                  <p className="text-xs text-gray-500">Search for up-to-date program info</p>
                </div>
              </div>
              <button
                onClick={() => setEnableSearch(!enableSearch)}
                className={`w-12 h-6 rounded-full transition-colors ${enableSearch ? 'bg-[#32b5f7]' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${enableSearch ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                <EduMondeLogo className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{aiName || 'Atlas'}</p>
                <p className="text-xs text-gray-500">{previewPersonality} AI Assistant</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-600 italic">
              "Hi, I'm {aiName || 'Atlas'}! I'll help you find the perfect educational path based on your goals and preferences."
            </p>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full py-4 bg-gradient-to-r from-[#32b5f7] to-[#2563eb] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            Generate My Path
            <i className="fa-solid fa-arrow-right" />
          </button>

          {/* Back Button */}
          <button
            onClick={onBack}
            className="w-full mt-3 py-3 text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            <i className="fa-solid fa-chevron-left mr-2" />
            Back to Questions
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-xs text-gray-400">
            <i className="fa-solid fa-shield-halved mr-1" />
            Powered by {import.meta.env.VITE_AI_PROVIDER_NAME || 'AI'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
