import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { StudentProfile, ResearchResult, ChatMessage } from '../types';
import { generatePathWithResearch, chat, getSettings } from '../services/ai';
import { EduMondeLogoIcon } from './EduMondeLogo';
import { edumondeCourses, EduMondeCourse } from '../data/courses';
import CourseCatalog from './CourseCatalog';
import ChatCourseCards from './ChatCourseCards';

interface Program {
  id: string;
  title: string;
  school: string;
  matchScore: number;
  duration: string;
  level: string;
  price: string;
  priceNumeric: number;
  format: string;
  highlights: string[];
  image: string;
  heroImage: string;
  isBestMatch?: boolean;
  description: string;
  features: { icon: string; title: string; description: string }[];
  instructors: { name: string; role: string; image: string }[];
  nextIntake: string;
  hoursPerWeek: string;
  field: string;
}

interface FitReason {
  icon: string;
  title: string;
  description: string;
}

interface StructuredRecommendation {
  profileSummary: string;
  compatibility: number;
  bestMatch: Program;
  alternatives: Program[];
  fitReasons: FitReason[];
  commitment: {
    hoursPerWeek: number;
    duration: string;
    effort: number;
    buffer: string;
  };
  insights: string;
  nextSteps: string[];
}

interface User {
  name: string;
  email: string;
}

interface ResultScreenProps {
  profile: StudentProfile;
  onRestart: () => void;
  onGoHome?: () => void;
  user?: User | null;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onSignOut?: () => void;
}

// Images are now sourced from the EduMonde course catalog (src/data/courses.ts)

// Instructor images pool
const instructorImages = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
];

// Instructor names pool
const instructorNames = [
  { name: 'Dr. Sarah Chen', role: 'Industry Expert' },
  { name: 'Prof. Michael Ross', role: 'Academic Director' },
  { name: 'Elena Rodriguez', role: 'Lead Instructor' },
  { name: 'Dr. James Wilson', role: 'Research Lead' },
  { name: 'Maria Santos', role: 'Senior Mentor' },
  { name: 'David Park', role: 'Tech Advisor' },
];

// Field key matching is now done via the EduMonde course catalog matchTags

// Helper function to safely convert a value to an array
const toArray = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    // Handle comma-separated or JSON strings
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Not JSON, try comma-separated
      return value.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [value];
  }
  return [];
};

// Convert EduMondeCourse to Program for display
function courseToProgram(course: EduMondeCourse, matchScore: number, isBest: boolean): Program {
  return {
    id: course.id,
    title: course.title,
    school: course.school,
    matchScore,
    duration: course.duration,
    level: course.level,
    price: course.priceFormatted,
    priceNumeric: course.price,
    format: course.format,
    highlights: course.highlights,
    image: course.image,
    heroImage: course.heroImage,
    isBestMatch: isBest,
    description: course.description,
    features: [
      { icon: 'fa-solid fa-certificate', title: course.accredited ? 'Accredited Program' : 'Certificate Included', description: course.accredited ? 'Internationally recognized accreditation.' : 'Receive a certificate upon completion.' },
      { icon: 'fa-solid fa-users', title: 'Expert Mentorship', description: 'Learn from industry professionals.' },
      { icon: 'fa-solid fa-bolt', title: course.highlights[0] || 'Accelerated Learning', description: course.highlights[1] || 'Flexible pacing.' },
      { icon: 'fa-solid fa-briefcase', title: 'Career Support', description: `Outcomes: ${course.careerOutcomes.slice(0, 2).join(', ')}.` },
    ],
    instructors: [
      { name: instructorNames[0].name, role: instructorNames[0].role, image: instructorImages[0] },
      { name: instructorNames[1].name, role: instructorNames[1].role, image: instructorImages[1] },
      { name: instructorNames[2].name, role: instructorNames[2].role, image: instructorImages[2] },
    ],
    nextIntake: course.nextIntake,
    hoursPerWeek: course.hoursPerWeek,
    field: course.field,
  };
}

// Match courses from EduMonde catalog based on AI response + profile
function matchCoursesFromCatalog(content: string, profile: StudentProfile): EduMondeCourse[] {
  // 1. Extract course IDs mentioned by AI
  const idMatches = content.match(/EDM-[A-Z]+-\d{3}/g) || [];
  const matchedById: EduMondeCourse[] = [];
  for (const id of idMatches) {
    const course = edumondeCourses.find(c => c.id === id);
    if (course && !matchedById.some(m => m.id === course.id)) matchedById.push(course);
  }
  if (matchedById.length >= 3) return matchedById.slice(0, 5);

  // 2. Match by field of interest
  const fieldsArray = toArray(profile.fieldsOfInterest);
  const fieldMatched: EduMondeCourse[] = [];
  for (const field of fieldsArray) {
    const lower = field.toLowerCase();
    for (const course of edumondeCourses) {
      if (course.matchTags.some(tag => lower.includes(tag) || tag.includes(lower))) {
        if (!matchedById.some(m => m.id === course.id) && !fieldMatched.some(m => m.id === course.id)) {
          fieldMatched.push(course);
        }
      }
    }
  }
  const combined = [...matchedById, ...fieldMatched];

  // 3. Fill remaining spots
  if (combined.length < 3) {
    for (const course of edumondeCourses) {
      if (!combined.some(m => m.id === course.id)) {
        combined.push(course);
        if (combined.length >= 5) break;
      }
    }
  }
  return combined.slice(0, 5);
}

export default function ResultScreen({ profile, onRestart, onGoHome, user, onOpenAuth, onSignOut }: ResultScreenProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rawRecommendations, setRawRecommendations] = useState<string>('');
  const [structuredData, setStructuredData] = useState<StructuredRecommendation | null>(null);
  const [researchResults, setResearchResults] = useState<ResearchResult[]>([]);
  const [modelUsed, setModelUsed] = useState<string>('');
  
  // Progress state
  const [currentPhase, setCurrentPhase] = useState<string>('Initializing...');
  const [progress, setProgress] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [completedQuestions, setCompletedQuestions] = useState<string[]>([]);

  // Full screen AI chat state
  const [showAIChat, setShowAIChat] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Course detail page state
  const [selectedCourse, setSelectedCourse] = useState<Program | null>(null);

  // Dashboard tab: 'matches' or 'catalog'
  const [dashboardTab, setDashboardTab] = useState<'matches' | 'catalog'>('matches');

  const settings = getSettings();

  // Handle "Interested" from course catalog or chat
  const handleCourseInterested = (course: EduMondeCourse) => {
    const program = courseToProgram(course, 85, false);
    setSelectedCourse(program);
  };

  useEffect(() => {
    generateRecommendations();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Parse AI response into structured data
  const parseRecommendations = (content: string): StructuredRecommendation => {
    // Extract compatibility score
    const compatMatch = content.match(/(\d{2,3})%/);
    const compatibility = compatMatch ? parseInt(compatMatch[1]) : 85 + Math.floor(Math.random() * 10);

    const fieldsArray = toArray(profile.fieldsOfInterest);

    // Match real EduMonde courses from the catalog
    const matchedCourses = matchCoursesFromCatalog(content, profile);
    const programs: Program[] = matchedCourses.map((course, idx) =>
      courseToProgram(course, Math.max(70, compatibility - (idx * 4)), idx === 0)
    );
    const bestCourse = matchedCourses[0];

    // REMOVED: old program generation - now using EduMonde catalog
    // Fit reasons, commitment, and return below
    const _unusedOldCode = false; if (_unusedOldCode) { }

    // Create fit reasons
    const scheduleArray = toArray(profile.schedulePreference);
    const fitReasons: FitReason[] = [
      { icon: 'fa-regular fa-calendar', title: 'Schedule Alignment', description: bestCourse ? `"${bestCourse.title}" fits your ${scheduleArray[0] || 'flexible'} schedule.` : `Matches your ${scheduleArray[0] || 'flexible'} availability.` },
      { icon: 'fa-solid fa-chart-line', title: 'Career Path ROI', description: bestCourse ? `Leads to: ${bestCourse.careerOutcomes.slice(0, 2).join(', ')}.` : `High placement in ${fieldsArray[0] || 'your field'}.` },
      { icon: 'fa-solid fa-bolt', title: 'Skill Gap Focus', description: bestCourse ? `Covers: ${bestCourse.skills.slice(0, 3).join(', ')}.` : `Key skills for ${profile.primaryGoal || 'growth'}.` },
    ];

    const hoursMap: Record<string, number> = { '2-5': 5, '5-10': 10, '10-20': 15, '20-30': 25, '30+': 35 };
    const availabilityHours = hoursMap[profile.weeklyAvailability || '10-20'] || 15;
    const courseHours = bestCourse ? parseInt(bestCourse.hoursPerWeek) || 12 : 12;

    return {
      profileSummary: `Based on your profile as a ${profile.currentSituation?.replace('-', ' ') || 'student'} interested in ${fieldsArray.slice(0, 2).join(' and ') || 'various fields'} with a ${profile.timeline || 'flexible'} timeline.`,
      compatibility,
      bestMatch: programs[0] || courseToProgram(edumondeCourses[0], compatibility, true),
      alternatives: programs.slice(1, 3),
      fitReasons,
      commitment: {
        hoursPerWeek: courseHours,
        duration: bestCourse?.duration || '3-6 Mo.',
        effort: Math.min(5, 2 + (courseHours / 10)),
        buffer: `${Math.max(0, availabilityHours - courseHours)}h buffer based on your ${availabilityHours}h weekly availability.`,
      },
      insights: content,
      nextSteps: [
        'Review recommended EduMonde programs below',
        'Compare costs and schedules',
        'Check scholarship availability',
        'Enroll to start learning',
      ],
    };
  };
  // Dead code removed — programs now come from EduMonde catalog (src/data/courses.ts)

  const generateRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await generatePathWithResearch(
        profile,
        settings.enableSearch,
        (phase: string, prog: number, question?: string, completed?: string[]) => {
          setCurrentPhase(phase);
          setProgress(prog);
          if (question) setCurrentQuestion(question);
          if (completed) setCompletedQuestions(completed);
        },
        settings.aiName,
        settings.aiPersonality,
        settings.customPrompt
      );
      
      setRawRecommendations(result.recommendations);
      setStructuredData(parseRecommendations(result.recommendations));
      setResearchResults(result.researchResults);
      setModelUsed(result.modelUsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isSending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsSending(true);
    setIsSearching(settings.enableSearch);

    try {
      // Call the chat function which now handles search internally
      const response = await chat(
        message,
        profile,
        researchResults,
        messages,
        settings.aiName,
        settings.aiPersonality,
        settings.customPrompt,
        settings.enableSearch
      );

      // Stop showing search indicator after search is done
      setIsSearching(false);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
      setIsSearching(false);
    }
  };

  const suggestedQuestions = [
    "What's the best program for my budget?",
    "How long until I can get a job?",
    "Are there any scholarships available?",
    "What skills should I prioritize first?",
    "How do I know if a program is accredited?",
    "What are the job prospects in this field?",
  ];

  // Markdown renderer with improved formatting
  const MarkdownContent = ({ content }: { content: string }) => (
    <div className="ai-analysis max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold text-gray-900 mt-8 mb-4 first:mt-0 pb-3 border-b-2 border-[#32b5f7]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <div className="mt-8 mb-4 first:mt-0">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                <span className="w-1.5 h-7 bg-gradient-to-b from-[#32b5f7] to-[#0ea5e9] rounded-full"></span>
                {children}
              </h2>
            </div>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-[#32b5f7]/50 rounded-full"></span>
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-semibold text-gray-700 mt-4 mb-2">{children}</h4>
          ),
          p: ({ children }) => (
            <p className="text-gray-600 leading-relaxed mb-4 text-[15px]">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="space-y-2 my-4 ml-0">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-3 my-4 ml-0 list-none">{children}</ol>
          ),
          li: ({ children }) => {
            // Check if content starts with a number (ordered list item)
            const content = String(children);
            const isNumbered = /^\d+\./.test(content);
            
            if (isNumbered) {
              return (
                <li className="flex gap-3 items-start bg-gradient-to-r from-blue-50 to-transparent p-3 rounded-lg border-l-4 border-[#32b5f7]">
                  <span className="text-gray-700 text-[15px]">{children}</span>
                </li>
              );
            }
            return (
              <li className="flex items-start gap-3 text-gray-600 text-[15px]">
                <span className="flex-shrink-0 w-2 h-2 bg-[#32b5f7] rounded-full mt-2"></span>
                <span className="flex-1">{children}</span>
              </li>
            );
          },
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="text-gray-700 italic">{children}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-[#32b5f7] bg-gradient-to-r from-blue-50 to-transparent py-4 px-5 my-6 rounded-r-xl text-gray-700">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.includes('language-');
            if (isBlock) {
              return (
                <code className="block bg-gray-900 text-gray-100 p-5 rounded-xl text-sm font-mono overflow-x-auto my-4 leading-relaxed">
                  {children}
                </code>
              );
            }
            return (
              <code className="bg-blue-50 text-[#32b5f7] px-2 py-1 rounded text-sm font-mono">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-gray-900 text-gray-100 p-5 rounded-xl overflow-x-auto my-4">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-6 rounded-xl border border-gray-200 shadow-sm">
              <table className="w-full border-collapse bg-white text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 text-left font-semibold text-sm border-b border-blue-400 whitespace-nowrap">
              {children}
            </th>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-gray-100">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-blue-50/50 transition-colors">
              {children}
            </tr>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-gray-600 text-sm align-top">
              {children}
            </td>
          ),
          a: ({ href, children }) => (
            <a 
              href={href} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[#32b5f7] hover:text-[#0ea5e9] underline decoration-dotted underline-offset-2 font-medium"
            >
              {children}
            </a>
          ),
          hr: () => (
            <hr className="my-8 border-0 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
          ),
          br: () => <br className="my-2" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f3f6f9] flex items-center justify-center p-5">
        <div className="w-full max-w-xl">
          <div className="flex justify-between items-end mb-2.5">
            <div>
              <h2 className="text-xs text-[#32b5f7] uppercase tracking-wider font-semibold mb-1">AI Analysis</h2>
              <p className="text-sm font-semibold text-gray-600">{currentPhase}</p>
            </div>
            <div className="text-sm font-bold text-[#32b5f7]">{progress}%</div>
          </div>
          
          <div className="w-full h-1.5 bg-gray-200 rounded-full mb-8 overflow-hidden">
            <motion.div 
              className="h-full bg-[#32b5f7] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="bg-white rounded-3xl p-10 shadow-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#32b5f7] to-[#0ea5e9] flex items-center justify-center animate-pulse">
                <EduMondeLogoIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{settings.aiName || 'Atlas'} is researching...</h1>
                <p className="text-gray-500 text-sm">Analyzing 12,000+ programs for you</p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 mb-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i < completedQuestions.length
                      ? 'bg-[#32b5f7]'
                      : i === completedQuestions.length
                      ? 'bg-[#32b5f7] animate-pulse'
                      : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>

            {currentQuestion && (
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-xs text-[#32b5f7] font-semibold uppercase tracking-wider mb-1">Currently Researching</p>
                <p className="text-sm text-gray-700">{currentQuestion}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="min-h-screen bg-[#f3f6f9] flex items-center justify-center p-5">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl p-10 shadow-sm text-center">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <i className="fa-solid fa-triangle-exclamation text-red-500 text-2xl"></i>
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-500 text-sm mb-6">{error}</p>
            <div className="flex gap-3">
              <button onClick={onRestart} className="flex-1 px-6 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-colors">Start Over</button>
              <button onClick={generateRecommendations} className="flex-1 px-6 py-3 bg-[#32b5f7] text-white rounded-xl font-semibold hover:bg-[#1da1e0] transition-colors">Try Again</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Full Screen AI Chat
  if (showAIChat) {
    return (
      <div className="min-h-screen bg-[#f3f6f9] flex flex-col">
        {/* Chat Header */}
        <nav className="bg-white px-6 h-16 flex items-center justify-between border-b border-gray-200 sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowAIChat(false)}
              className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <i className="fa-solid fa-arrow-left"></i>
            </button>
            <button 
              onClick={onGoHome}
              className="font-extrabold text-xl text-[#32b5f7] flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <i className="fa-solid fa-graduation-cap"></i>
              <span className="hidden sm:inline">EduMonde</span>
            </button>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-[#32b5f7] to-[#0ea5e9] flex items-center justify-center ${isSending || isSearching ? 'animate-pulse' : ''}`}>
                <EduMondeLogoIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900">{settings.aiName || 'Atlas'}</h1>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  {isSearching ? 'Searching web...' : isSending ? 'Thinking...' : 'Online • Can search the web'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-blue-50 text-[#32b5f7] px-2 py-1 rounded-lg capitalize">{settings.aiPersonality || 'friendly'}</span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">{modelUsed}</span>
            {user ? (
              <div className="hidden sm:flex items-center gap-2 ml-2">
                <div className="w-8 h-8 bg-[#32b5f7] rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </div>
            ) : (
              <button 
                onClick={() => onOpenAuth?.('signin')}
                className="hidden sm:block px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Sign in
              </button>
            )}
          </div>
        </nav>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 ? (
              <div className="h-full min-h-[60vh] flex flex-col items-center justify-center text-center">
                <div className="mb-6 w-20 h-20 rounded-full bg-gradient-to-br from-[#32b5f7] to-[#0ea5e9] flex items-center justify-center shadow-xl">
                  <EduMondeLogoIcon className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Hi, I'm {settings.aiName || 'Atlas'}!</h2>
                <p className="text-gray-500 mb-8 max-w-md">
                  I have your full profile, research data, and can search the web for the latest information. Ask me anything about your educational path!
                </p>
                <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(q)}
                      className="text-left text-sm p-4 bg-white hover:bg-blue-50 hover:border-[#32b5f7] border border-gray-200 rounded-xl text-gray-700 transition-all shadow-sm"
                    >
                      <i className="fa-solid fa-message text-[#32b5f7] mr-2"></i>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] ${msg.role === 'user' ? '' : 'flex gap-3'}`}>
                      {msg.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#32b5f7] to-[#0ea5e9] flex items-center justify-center flex-shrink-0">
                          <EduMondeLogoIcon className="w-5 h-5 text-white" />
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-5 py-3 ${
                          msg.role === 'user'
                            ? 'bg-[#32b5f7] text-white'
                            : 'bg-white shadow-sm border border-gray-100'
                        }`}
                      >
                        {msg.role === 'user' ? (
                          <p className="text-sm">{msg.content}</p>
                        ) : (
                          <>
                            <MarkdownContent content={msg.content} />
                            <ChatCourseCards
                              messageContent={msg.content}
                              onInterested={(course) => {
                                setShowAIChat(false);
                                handleCourseInterested(course);
                              }}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {(isSending || isSearching) && (
                  <div className="flex justify-start">
                    <div className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-br from-[#32b5f7] to-[#0ea5e9] flex items-center justify-center flex-shrink-0 ${isSending || isSearching ? 'animate-pulse' : ''}`}>
                        <EduMondeLogoIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="bg-white shadow-sm border border-gray-100 rounded-2xl px-5 py-3">
                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                          {isSearching ? (
                            <>
                              <motion.i 
                                className="fa-solid fa-globe text-[#32b5f7]"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                              />
                              <span>Searching the web...</span>
                            </>
                          ) : (
                            <>
                              <div className="flex gap-1">
                                <motion.span 
                                  className="w-2 h-2 bg-[#32b5f7] rounded-full"
                                  animate={{ y: [0, -4, 0] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                />
                                <motion.span 
                                  className="w-2 h-2 bg-[#32b5f7] rounded-full"
                                  animate={{ y: [0, -4, 0] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
                                />
                                <motion.span 
                                  className="w-2 h-2 bg-[#32b5f7] rounded-full"
                                  animate={{ y: [0, -4, 0] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
                                />
                              </div>
                              <span>Thinking...</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </>
            )}
          </div>
        </div>

        {/* Chat Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputMessage);
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about programs, costs, career paths, or anything else..."
                className="flex-1 px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] focus:ring-2 focus:ring-[#32b5f7]/20 transition-all"
                disabled={isSending}
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                className="px-6 py-4 bg-[#32b5f7] text-white rounded-xl font-semibold hover:bg-[#1da1e0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <i className="fa-solid fa-paper-plane"></i>
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
            <p className="text-center text-xs text-gray-400 mt-3">
              <i className="fa-solid fa-shield-halved mr-1"></i>
              AI can search the web for real-time information
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Course Detail Page
  if (selectedCourse) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="border-b border-gray-200 py-3 sticky top-0 bg-white z-40">
          <div className="max-w-[1140px] mx-auto px-5 flex justify-between items-center">
            <button 
              onClick={onGoHome}
              className="font-extrabold text-xl text-[#00a3e0] flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <i className="fa-solid fa-graduation-cap"></i>
              <span>EduMonde</span>
            </button>
            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <span>{user.name}</span>
                  <div className="w-8 h-8 bg-[#00a3e0] rounded-full flex items-center justify-center text-white font-medium">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => onOpenAuth?.('signin')}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Sign in
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="max-w-[1140px] mx-auto px-5 py-8">
          {/* Main content with right margin for fixed sidebar on large screens */}
          <div className="lg:mr-[380px]">
            {/* Main Content */}
            <main>
              {/* Breadcrumb */}
              <div className="text-sm text-gray-500 mb-5">
                <button onClick={() => setSelectedCourse(null)} className="hover:text-[#00a3e0]">Home</button>
                <span className="mx-2">›</span>
                <span>Programs</span>
                <span className="mx-2">›</span>
                <span className="text-gray-700">{selectedCourse.title}</span>
              </div>

              {/* Badges */}
              <div className="flex gap-2 mb-4">
                <span className="bg-[#e0f2fe] text-[#0369a1] px-3 py-1 rounded text-xs font-bold uppercase">
                  {selectedCourse.field}
                </span>
                <span className="bg-[#dcfce7] text-[#15803d] px-3 py-1 rounded text-xs font-bold uppercase flex items-center gap-1">
                  <i className="fa-solid fa-check"></i> Verified Institution
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight tracking-tight">
                {selectedCourse.title}
              </h1>
              
              {/* Subtitle */}
              <div className="text-gray-500 mb-10 flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-building-columns"></i>
                  {selectedCourse.school}
                </span>
                <span>• {selectedCourse.format}</span>
                <span>• Accredited</span>
              </div>

              {/* Program Overview */}
              <section className="mb-10">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-book-open text-[#00a3e0]"></i>
                  Program Overview
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {selectedCourse.description}
                </p>

                {/* Features Grid */}
                <div className="grid md:grid-cols-2 gap-5">
                  {selectedCourse.features.map((feature, i) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-5 flex gap-4">
                      <i className={`${feature.icon} text-[#00a3e0] text-lg mt-1`}></i>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">{feature.title}</h4>
                        <p className="text-sm text-gray-500">{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Instructors */}
              <section className="mt-12">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Learn From The Best</h3>
                <div className="grid md:grid-cols-3 gap-5">
                  {selectedCourse.instructors.map((instructor, i) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-5 text-center">
                      <img 
                        src={instructor.image} 
                        alt={instructor.name}
                        className="w-16 h-16 rounded-full object-cover mx-auto mb-4 border-2 border-gray-100"
                      />
                      <h4 className="font-semibold text-gray-900">{instructor.name}</h4>
                      <p className="text-sm text-gray-500">{instructor.role}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Hero Image */}
              <div className="mt-10 rounded-2xl overflow-hidden">
                <img 
                  src={selectedCourse.heroImage} 
                  alt={selectedCourse.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            </main>
          </div>

          {/* Fixed Sidebar - Pricing Card */}
          <aside className="hidden lg:block fixed top-[80px] right-[calc(50%-570px+20px)] w-[340px] max-h-[calc(100vh-100px)] overflow-y-auto">
            <div className="border border-gray-200 rounded-2xl p-8 shadow-lg bg-white">
                {/* Scholarship Badge */}
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-gray-500">Program Fee</span>
                  <span className="bg-[#00a3e0] text-white px-2.5 py-1 rounded text-[10px] font-bold">
                    Scholarships Open
                  </span>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-gray-900">{selectedCourse.price}</span>
                  <span className="text-gray-500 text-sm ml-2">Total Program Cost</span>
                </div>

                {/* Details List */}
                <ul className="border-t border-gray-200 pt-5 space-y-4 mb-6">
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                      <i className="fa-regular fa-clock w-5"></i> Duration
                    </span>
                    <strong>{selectedCourse.duration}</strong>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                      <i className="fa-regular fa-calendar w-5"></i> Next Intake
                    </span>
                    <strong>{selectedCourse.nextIntake}</strong>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                      <i className="fa-solid fa-wallet w-5"></i> Financing
                    </span>
                    <strong className="text-[#00a3e0]">
                      {selectedCourse.priceNumeric > 0 
                        ? `From $${Math.ceil(selectedCourse.priceNumeric / 12)}/mo` 
                        : 'Free'}
                    </strong>
                  </li>
                </ul>

                {/* Intensity Alert */}
                <div className="bg-[#fffcf0] border border-[#fef3c7] rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-2">
                    <i className="fa-solid fa-circle-info text-amber-600 mt-0.5"></i>
                    <div>
                      <strong className="text-sm text-gray-900 block mb-1">
                        {parseInt(selectedCourse.hoursPerWeek) > 15 ? 'High' : 'Moderate'} Intensity Program
                      </strong>
                      <p className="text-xs text-gray-600">
                        Estimated {selectedCourse.hoursPerWeek} hours/week. 
                        {parseInt(selectedCourse.hoursPerWeek) > 15 
                          ? ' Recommended for dedicated learners.' 
                          : ' Fits well with other commitments.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CTA Buttons */}
                <button className="w-full bg-[#00a3e0] text-white py-3.5 rounded-lg font-semibold mb-3 hover:bg-[#0284c7] transition-colors">
                  Enroll Now
                </button>
                <button className="w-full border border-gray-200 py-3.5 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                  Book Advisor Call
                </button>

                {/* Guarantee */}
                <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1.5">
                  <i className="fa-solid fa-shield-check text-[#00a3e0]"></i>
                  Money-Back Guarantee Eligible
                </p>
              </div>

              {/* Match Score */}
              <div className="border border-gray-200 rounded-xl p-4 mt-4 flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-[#00a3e0] to-[#0ea5e9] rounded-xl flex items-center justify-center text-white font-bold text-lg">
                  {selectedCourse.matchScore}%
                </div>
                <div>
                  <div className="font-semibold text-gray-900">AI Match Score</div>
                  <div className="text-xs text-gray-500">Based on your profile analysis</div>
                </div>
              </div>

              {/* Talk to AI */}
              <button
                onClick={() => {
                  setSelectedCourse(null);
                  setShowAIChat(true);
                }}
                className="w-full mt-4 bg-gray-900 text-white rounded-xl p-4 flex items-center gap-3 hover:bg-gray-800 transition-colors group"
              >
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <EduMondeLogoIcon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-semibold">Ask {settings.aiName || 'Atlas'}</div>
                  <div className="text-xs opacity-70">Questions about this program</div>
                </div>
                <i className="fa-solid fa-chevron-right group-hover:translate-x-1 transition-transform"></i>
              </button>
          </aside>

          {/* Mobile Pricing Card (shown only on mobile) */}
          <div className="lg:hidden mt-8 border border-gray-200 rounded-2xl p-6 shadow-lg bg-white">
            {/* Scholarship Badge */}
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs text-gray-500">Program Fee</span>
              <span className="bg-[#00a3e0] text-white px-2.5 py-1 rounded text-[10px] font-bold">
                Scholarships Open
              </span>
            </div>

            {/* Price */}
            <div className="mb-4">
              <span className="text-3xl font-extrabold text-gray-900">{selectedCourse.price}</span>
              <span className="text-gray-500 text-sm ml-2">Total</span>
            </div>

            {/* CTA Buttons */}
            <button className="w-full bg-[#00a3e0] text-white py-3.5 rounded-lg font-semibold mb-3 hover:bg-[#0284c7] transition-colors">
              Enroll Now
            </button>
            <button className="w-full border border-gray-200 py-3 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors text-sm">
              Book Advisor Call
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-50 py-16 mt-20 border-t border-gray-200">
          <div className="max-w-[1140px] mx-auto px-5 text-center text-sm text-gray-500">
            © 2026 EduMonde. Powered by EduMonde AI. ISO 27001 Certified.
          </div>
        </footer>
      </div>
    );
  }

  // Main Results Dashboard
  return (
    <div className="min-h-screen bg-[#f3f6f9]">
      {/* Navbar */}
      <nav className="bg-white px-6 lg:px-10 h-16 flex items-center justify-between border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center gap-8">
          <button 
            onClick={onGoHome}
            className="font-extrabold text-xl text-[#32b5f7] flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <i className="fa-solid fa-graduation-cap"></i>
            <span>EduMonde</span>
          </button>
          <div className="hidden md:flex gap-6">
            <button 
              onClick={() => setDashboardTab('catalog')} 
              className={`text-sm font-medium transition-colors ${dashboardTab === 'catalog' ? 'text-gray-900 font-semibold' : 'text-gray-500 hover:text-gray-700'}`}
            >
              All Courses
            </button>
            <button 
              onClick={() => setDashboardTab('matches')} 
              className={`text-sm font-medium transition-colors ${dashboardTab === 'matches' ? 'text-gray-900 font-semibold' : 'text-gray-500 hover:text-gray-700'}`}
            >
              My Matches
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowAIChat(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-blue-200 transition-all group"
          >
            <EduMondeLogoIcon className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
            <span>Ask {settings.aiName || 'Atlas'}</span>
          </button>
          
          {/* User section */}
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#32b5f7] rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:inline">{user.name}</span>
              </div>
              <button 
                onClick={onSignOut}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onOpenAuth?.('signin')}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Sign in
            </button>
          )}
          
          <button onClick={onRestart} className="text-sm text-gray-500 hover:text-gray-700">
            <i className="fa-solid fa-arrow-rotate-left"></i>
          </button>
        </div>
      </nav>

      <div className="max-w-[1200px] mx-auto px-5 py-10">
        {/* Mobile Tab Switcher */}
        <div className="md:hidden flex gap-2 mb-6">
          <button 
            onClick={() => setDashboardTab('matches')} 
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${dashboardTab === 'matches' ? 'bg-[#32b5f7] text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}
          >
            My Matches
          </button>
          <button 
            onClick={() => setDashboardTab('catalog')} 
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${dashboardTab === 'catalog' ? 'bg-[#32b5f7] text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}
          >
            All Courses
          </button>
        </div>

        {/* Course Catalog View */}
        {dashboardTab === 'catalog' ? (
          <CourseCatalog onInterested={handleCourseInterested} />
        ) : (
        <>
        {/* Header */}
        <header className="flex flex-col lg:flex-row justify-between items-start gap-6 mb-8">
          <div>
            <div className="text-[#32b5f7] text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-2">
              <i className="fa-solid fa-wand-magic-sparkles"></i>
              AI Match Results
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">We found your perfect academic path.</h1>
            <p className="text-gray-500 max-w-xl">{structuredData?.profileSummary}</p>
          </div>
          <div className="bg-white px-6 py-5 rounded-2xl shadow-sm text-center min-w-[120px]">
            <span className="text-3xl font-extrabold text-gray-900 block">{structuredData?.compatibility || 94}%</span>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Compatibility</span>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <main className="lg:col-span-2">
            {/* Section Header */}
            <div className="flex justify-between items-center mb-4">
              <div className="text-base font-bold flex items-center gap-2">
                <i className="fa-solid fa-bullseye text-[#32b5f7]"></i>
                Recommended for You
              </div>
              <div className="text-xs text-gray-400">Updated moments ago</div>
            </div>

            {/* Best Match Hero Card */}
            {structuredData?.bestMatch && (
              <div className="bg-white rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row mb-10">
                <div 
                  className="w-full md:w-[40%] min-h-[200px] md:min-h-[320px] bg-gray-200 relative bg-cover bg-center"
                  style={{ backgroundImage: `url(${structuredData.bestMatch.image})` }}
                >
                  <div className="absolute top-5 left-5 bg-[#32b5f7] text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <i className="fa-solid fa-bolt"></i>
                    Best Match
                  </div>
                </div>
                <div className="w-full md:w-[60%] p-8 bg-[#eef9ff] flex flex-col">
                  <h2 className="text-2xl font-bold text-gray-900 mb-5">{structuredData.bestMatch.title}</h2>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="bg-white px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                      <i className="fa-regular fa-clock text-[#32b5f7]"></i>
                      {structuredData.bestMatch.duration}
                    </span>
                    <span className="bg-white px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                      <i className="fa-solid fa-book-open text-[#32b5f7]"></i>
                      {structuredData.bestMatch.level}
                    </span>
                    <span className="bg-white px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                      <i className="fa-solid fa-certificate text-[#32b5f7]"></i>
                      {structuredData.bestMatch.format}
                    </span>
                  </div>

                  <ul className="space-y-2 mb-auto">
                    {structuredData.bestMatch.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                        <i className="fa-regular fa-circle-check text-[#32b5f7]"></i>
                        {h}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 pt-5 border-t border-gray-200/50 flex justify-between items-end">
                    <div>
                      <span className="text-[11px] text-gray-500 block mb-1">Estimated Cost</span>
                      <span className="text-xl font-extrabold text-gray-900">{structuredData.bestMatch.price}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedCourse(structuredData.bestMatch)}
                      className="bg-[#32b5f7] text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#1da1e0] transition-colors flex items-center gap-2"
                    >
                      Learn More
                      <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Alternatives */}
            {structuredData?.alternatives && structuredData.alternatives.length > 0 && (
              <>
                <div className="flex justify-between items-center mb-4">
                  <div className="text-base font-bold flex items-center gap-2">
                    <i className="fa-solid fa-arrow-trend-up text-[#32b5f7]"></i>
                    Alternative Paths
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-5 mb-10">
                  {structuredData.alternatives.map((alt, i) => (
                    <div 
                      key={i} 
                      onClick={() => setSelectedCourse(alt)}
                      className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm cursor-pointer hover:shadow-md hover:border-[#32b5f7] border border-transparent transition-all"
                    >
                      <img 
                        src={alt.image} 
                        alt={alt.title}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-[#32b5f7]">{alt.matchScore}% MATCH</span>
                          <span className="text-gray-700">{alt.price}</span>
                        </div>
                        <h3 className="font-bold text-sm text-gray-900 mb-1 truncate">{alt.title}</h3>
                        <p className="text-xs text-gray-500 mb-2">{alt.school}</p>
                        <div className="flex justify-between text-[10px] text-gray-400">
                          <span><i className="fa-regular fa-clock mr-1"></i>{alt.duration}</span>
                          <span><i className="fa-solid fa-award mr-1"></i>{alt.level}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Full AI Analysis */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div className="text-base font-bold flex items-center gap-2">
                  <i className="fa-solid fa-file-lines text-[#32b5f7]"></i>
                  Full AI Analysis
                </div>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">{modelUsed}</span>
              </div>
              <MarkdownContent content={rawRecommendations} />
            </div>
          </main>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Why It Fits Widget */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="font-bold text-sm mb-5 flex items-center gap-2">
                <i className="fa-solid fa-puzzle-piece text-[#32b5f7]"></i>
                Why It Fits You
              </div>
              <p className="text-xs text-gray-500 mb-5">Our AI analyzed 12,000+ data points for this match.</p>
              
              {structuredData?.fitReasons.map((reason, i) => (
                <div key={i} className="flex gap-4 mb-5 last:mb-0">
                  <div className="w-10 h-10 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className={`${reason.icon} text-gray-700`}></i>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-1">{reason.title}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{reason.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Commitment Widget */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="font-bold text-sm mb-5 flex items-center gap-2">
                <i className="fa-regular fa-clock text-[#32b5f7]"></i>
                Commitment Alert
              </div>
              
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span>{structuredData?.commitment.hoursPerWeek || 15} Hours / Week</span>
                <span className="text-gray-400 font-normal">Moderate Pace</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full mb-2 overflow-hidden">
                <div className="h-full bg-[#32b5f7] rounded-full" style={{ width: '70%' }}></div>
              </div>
              <span className="text-[10px] text-gray-400 italic block mb-5">{structuredData?.commitment.buffer}</span>

              <div className="grid grid-cols-2 gap-3">
                <div className="border border-gray-200 rounded-xl p-3 text-center">
                  <small className="text-[9px] text-gray-400 uppercase tracking-wider block mb-1">Duration</small>
                  <span className="text-sm font-bold">{structuredData?.commitment.duration || '6 Mo.'}</span>
                </div>
                <div className="border border-gray-200 rounded-xl p-3 text-center">
                  <small className="text-[9px] text-gray-400 uppercase tracking-wider block mb-1">Effort</small>
                  <span className="text-sm font-bold">{structuredData?.commitment.effort?.toFixed(1) || '4.2'}/5</span>
                </div>
              </div>
            </div>

            {/* Ask AI Button */}
            <button
              onClick={() => setShowAIChat(true)}
              className="w-full bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-2xl p-5 shadow-sm hover:shadow-lg hover:shadow-blue-200 transition-all group"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <EduMondeLogoIcon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-bold">Talk to {settings.aiName || 'Atlas'}</div>
                  <div className="text-xs opacity-80">Ask questions, get personalized advice • Can search web</div>
                </div>
                <i className="fa-solid fa-chevron-right ml-auto group-hover:translate-x-1 transition-transform"></i>
              </div>
            </button>

            {/* Verified Badge */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 flex gap-3 items-center">
              <i className="fa-regular fa-circle-check text-xl text-gray-700"></i>
              <div className="text-[10px] text-gray-500 leading-relaxed">
                <strong className="text-gray-700">Certified Recommendations.</strong> These matches are independently verified for quality.
              </div>
            </div>

            {/* Research Data */}
            {researchResults.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="font-bold text-sm mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-magnifying-glass text-[#32b5f7]"></i>
                  Research Data
                  <span className="ml-auto text-xs font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{researchResults.length} topics</span>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {researchResults.map((r, i) => (
                    <div key={i} className="text-xs text-gray-600 p-2 bg-gray-50 rounded-lg">
                      <span className="text-[#32b5f7] font-semibold mr-1">{i + 1}.</span>
                      {r.question}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        </>
        )}

        {/* Footer */}
        <footer className="border-t border-gray-200 mt-16 pt-5 flex flex-col sm:flex-row justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 mb-2 sm:mb-0">
            <i className="fa-solid fa-shield-halved text-[#32b5f7]"></i>
            Secure & Encrypted Orientation Portal
          </span>
          <span>© 2026 EduMonde. All rights reserved.</span>
        </footer>
      </div>
    </div>
  );
}
