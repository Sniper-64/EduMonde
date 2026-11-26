import { useState, useCallback, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuestionCard } from './components/QuestionCard';
import { ApiKeySetup } from './components/ApiKeySetup';
import ResultScreen from './components/ResultScreen';
import { AuthPages } from './components/AuthPages';
import { questions } from './data/questions';
import { Answers, StudentProfile } from './types';

type Screen = 'welcome' | 'questions' | 'apikey' | 'results';
type AuthMode = 'signin' | 'signup' | null;

interface User {
  name: string;
  email: string;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('edumonde_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        // Invalid data
      }
    }
  }, []);

  const handleStart = useCallback(() => {
    setScreen('questions');
    setCurrentStep(0);
  }, []);

  const handleGoHome = useCallback(() => {
    setScreen('welcome');
    setCurrentStep(0);
    setAnswers({});
  }, []);

  const handleOpenAuth = useCallback((mode: 'signin' | 'signup') => {
    setAuthMode(mode);
  }, []);

  const handleCloseAuth = useCallback(() => {
    setAuthMode(null);
  }, []);

  const handleAuthSuccess = useCallback((newUser: User) => {
    setUser(newUser);
    setAuthMode(null);
  }, []);

  const handleSwitchAuthMode = useCallback(() => {
    setAuthMode(prev => prev === 'signin' ? 'signup' : 'signin');
  }, []);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('edumonde_user');
    setUser(null);
    setScreen('welcome');
    setCurrentStep(0);
    setAnswers({});
  }, []);

  const currentQuestion = questions[currentStep];

  const handleAnswer = useCallback((value: string | string[] | number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
  }, [currentQuestion.id]);

  const handleNext = useCallback(() => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Questions done — go to AI customization
      setScreen('apikey');
    }
  }, [currentStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const handleSkip = useCallback(() => {
    // Mark as skipped and move to next
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: '__skipped__' }));
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setScreen('apikey');
    }
  }, [currentQuestion.id, currentStep]);

  const handleApiKeyComplete = useCallback(() => {
    setScreen('results');
  }, []);

  const handleBackToQuestions = useCallback(() => {
    setScreen('questions');
    setCurrentStep(questions.length - 1);
  }, []);

  const handleRestart = useCallback(() => {
    setScreen('welcome');
    setCurrentStep(0);
    setAnswers({});
  }, []);

  // Convert answers to StudentProfile
  const getProfile = (): StudentProfile => {
    return {
      currentSituation: answers.currentSituation as string,
      educationLevel: answers.educationLevel as string,
      fieldsOfInterest: answers.fieldsOfInterest as string[],
      primaryGoal: answers.primaryGoal as string,
      timeline: answers.timeline as string,
      weeklyAvailability: answers.weeklyAvailability as string,
      schedulePreference: answers.schedulePreference as string[],
      budget: answers.budget as string,
      learningStyle: answers.learningStyle as string[],
      additionalInfo: answers.additionalInfo as string,
    };
  };

  // Auth modal (shown on any screen)
  const authModal = authMode && (
    <AuthPages
      mode={authMode}
      onClose={handleCloseAuth}
      onSuccess={handleAuthSuccess}
      onSwitchMode={handleSwitchAuthMode}
    />
  );

  if (screen === 'welcome') {
    return (
      <>
        <WelcomeScreen 
          onStart={handleStart} 
          user={user}
          onOpenAuth={handleOpenAuth}
          onSignOut={handleSignOut}
        />
        {authModal}
      </>
    );
  }

  if (screen === 'apikey') {
    return (
      <>
        <ApiKeySetup onComplete={handleApiKeyComplete} onBack={handleBackToQuestions} />
        {authModal}
      </>
    );
  }

  if (screen === 'results') {
    return (
      <>
        <ResultScreen 
          profile={getProfile()} 
          onRestart={handleRestart}
          onGoHome={handleGoHome}
          user={user}
          onOpenAuth={handleOpenAuth}
          onSignOut={handleSignOut}
        />
        {authModal}
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center py-8">
        <QuestionCard
          question={currentQuestion}
          currentAnswer={answers[currentQuestion.id] || (currentQuestion.type === 'multi' ? [] : '')}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onBack={handleBack}
          onSkip={handleSkip}
          isFirst={currentStep === 0}
          isLast={currentStep === questions.length - 1}
          totalQuestions={questions.length}
          onGoHome={handleGoHome}
        />
      </div>
      {authModal}
    </>
  );
}
