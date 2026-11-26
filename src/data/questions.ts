import { Question } from '../types';

export const questions: Question[] = [
  {
    id: 'currentSituation',
    step: 1,
    title: 'What is your current situation?',
    subtitle: 'Select the option that best describes where you are right now in your education or career journey.',
    whyWeAsk: 'Understanding your current stage helps us recommend programs that match your experience level and timeline.',
    type: 'single',
    options: [
      { id: 'high-school', label: 'High School Student', description: 'Currently in or recently graduated from secondary education.', icon: 'fa-solid fa-school' },
      { id: 'university', label: 'University Student', description: 'Currently enrolled in higher education.', icon: 'fa-solid fa-university' },
      { id: 'recent-grad', label: 'Recent Graduate', description: 'Graduated within the last 2 years.', icon: 'fa-solid fa-graduation-cap' },
      { id: 'working', label: 'Working Professional', description: 'Currently employed and looking to upskill.', icon: 'fa-solid fa-briefcase' },
      { id: 'career-change', label: 'Career Changer', description: 'Looking to transition to a new field.', icon: 'fa-solid fa-shuffle' },
      { id: 'returning', label: 'Returning to Education', description: 'Taking a break and coming back to learn.', icon: 'fa-solid fa-rotate-left' },
      { id: 'unemployed', label: 'Job Seeker', description: 'Currently looking for employment.', icon: 'fa-solid fa-magnifying-glass' }
    ],
    required: true
  },
  {
    id: 'educationLevel',
    step: 2,
    title: 'What is your highest education level?',
    subtitle: 'Select the highest level of education you have completed or are currently pursuing.',
    whyWeAsk: 'Your academic background allows our AI to filter programs that match your eligibility criteria, saving you hours of research.',
    type: 'single',
    options: [
      { id: 'no-diploma', label: 'No Formal Diploma', description: 'Self-taught or informal education background.', icon: 'fa-solid fa-seedling' },
      { id: 'high-school', label: 'High School / Secondary', description: 'Secondary education completed or in progress.', icon: 'fa-solid fa-school' },
      { id: 'associate', label: 'Associate Degree', description: '2-year college degree or equivalent.', icon: 'fa-solid fa-award' },
      { id: 'bachelor', label: "Bachelor's Degree", description: '4-year university degree completed.', icon: 'fa-solid fa-graduation-cap' },
      { id: 'master', label: "Master's Degree", description: 'Graduate-level education completed.', icon: 'fa-solid fa-user-graduate' },
      { id: 'doctorate', label: 'Doctorate / PhD', description: 'Doctoral-level education completed.', icon: 'fa-solid fa-crown' }
    ],
    required: true
  },
  {
    id: 'fieldsOfInterest',
    step: 3,
    title: 'What fields interest you the most?',
    subtitle: 'Select up to 3 areas you want to explore or develop skills in.',
    whyWeAsk: 'Knowing your interests helps us match you with programs in domains that excite you, increasing your chances of success.',
    type: 'multi',
    maxSelections: 3,
    options: [
      { id: 'tech', label: 'Technology & Software', description: 'Web, mobile, software development.', icon: 'fa-solid fa-code' },
      { id: 'data', label: 'Data & Analytics', description: 'Data science, AI, machine learning.', icon: 'fa-solid fa-chart-line' },
      { id: 'cybersecurity', label: 'Cybersecurity', description: 'Security, ethical hacking, compliance.', icon: 'fa-solid fa-shield-halved' },
      { id: 'business', label: 'Business & Management', description: 'MBA, leadership, strategy.', icon: 'fa-solid fa-building' },
      { id: 'marketing', label: 'Marketing & Growth', description: 'Digital marketing, branding, sales.', icon: 'fa-solid fa-bullhorn' },
      { id: 'design', label: 'Design & Creative', description: 'UX/UI, graphic design, multimedia.', icon: 'fa-solid fa-palette' },
      { id: 'healthcare', label: 'Healthcare', description: 'Medical, nursing, health management.', icon: 'fa-solid fa-heart-pulse' },
      { id: 'finance', label: 'Finance & Accounting', description: 'Investment, banking, fintech.', icon: 'fa-solid fa-coins' },
      { id: 'languages', label: 'Languages', description: 'English, French, Spanish, etc.', icon: 'fa-solid fa-language' },
      { id: 'engineering', label: 'Engineering', description: 'Mechanical, electrical, civil.', icon: 'fa-solid fa-gears' }
    ],
    required: true
  },
  {
    id: 'primaryGoal',
    step: 4,
    title: 'What is your primary goal?',
    subtitle: 'What do you want to achieve through this learning journey?',
    whyWeAsk: 'Your goal shapes everything—from program type to duration. This helps us prioritize practical outcomes over generic recommendations.',
    type: 'single',
    options: [
      { id: 'first-job', label: 'Land My First Job', description: 'Get hired in a new field.', icon: 'fa-solid fa-rocket' },
      { id: 'promotion', label: 'Get a Promotion', description: 'Advance in my current career.', icon: 'fa-solid fa-stairs' },
      { id: 'career-switch', label: 'Switch Careers', description: 'Transition to a different industry.', icon: 'fa-solid fa-right-left' },
      { id: 'certification', label: 'Earn a Certification', description: 'Get officially certified in a skill.', icon: 'fa-solid fa-certificate' },
      { id: 'degree', label: 'Earn a Degree', description: 'Complete a formal degree program.', icon: 'fa-solid fa-scroll' },
      { id: 'skills', label: 'Build Specific Skills', description: 'Learn targeted skills for projects.', icon: 'fa-solid fa-screwdriver-wrench' },
      { id: 'exploring', label: 'Just Exploring', description: 'Not sure yet, want to discover options.', icon: 'fa-solid fa-compass' }
    ],
    required: true
  },
  {
    id: 'timeline',
    step: 5,
    title: 'What is your ideal timeline?',
    subtitle: 'How quickly do you need to achieve your goal?',
    whyWeAsk: 'Your timeline determines whether we recommend intensive bootcamps, part-time courses, or longer degree programs.',
    type: 'single',
    options: [
      { id: 'asap', label: '1-3 Months', description: 'Urgent — need results fast.', icon: 'fa-solid fa-bolt' },
      { id: 'short', label: '3-6 Months', description: 'Short-term focused learning.', icon: 'fa-solid fa-calendar-week' },
      { id: 'medium', label: '6-12 Months', description: 'Balanced pace with depth.', icon: 'fa-solid fa-calendar' },
      { id: 'long', label: '1-2 Years', description: 'Comprehensive program.', icon: 'fa-solid fa-calendar-days' },
      { id: 'flexible', label: 'Flexible / No Rush', description: 'Open to longer timelines.', icon: 'fa-solid fa-infinity' }
    ],
    required: true
  },
  {
    id: 'weeklyAvailability',
    step: 6,
    title: 'How many hours per week can you dedicate?',
    subtitle: 'Be realistic — consistency matters more than intensity.',
    whyWeAsk: 'Matching program workload to your availability prevents burnout and increases completion rates.',
    type: 'single',
    options: [
      { id: '2-5', label: '2-5 hours/week', description: 'Very limited time available.', icon: 'fa-solid fa-hourglass-start' },
      { id: '5-10', label: '5-10 hours/week', description: 'Part-time commitment.', icon: 'fa-solid fa-hourglass-half' },
      { id: '10-20', label: '10-20 hours/week', description: 'Serious part-time effort.', icon: 'fa-solid fa-hourglass-end' },
      { id: '20-30', label: '20-30 hours/week', description: 'Near full-time study.', icon: 'fa-solid fa-hourglass' },
      { id: '30+', label: '30+ hours/week', description: 'Full-time dedication.', icon: 'fa-solid fa-fire' }
    ],
    required: true
  },
  {
    id: 'schedulePreference',
    step: 7,
    title: 'When do you prefer to study?',
    subtitle: 'Select all time slots that work for you.',
    whyWeAsk: 'This helps us recommend programs with schedules that fit your lifestyle—live classes, self-paced, or weekend intensives.',
    type: 'multi',
    maxSelections: 4,
    options: [
      { id: 'morning', label: 'Mornings', description: 'Before noon.', icon: 'fa-solid fa-sun' },
      { id: 'afternoon', label: 'Afternoons', description: '12pm to 6pm.', icon: 'fa-solid fa-cloud-sun' },
      { id: 'evening', label: 'Evenings', description: '6pm to 10pm.', icon: 'fa-solid fa-moon' },
      { id: 'night', label: 'Late Night', description: 'After 10pm.', icon: 'fa-solid fa-star' },
      { id: 'weekends', label: 'Weekends Only', description: 'Saturday and Sunday.', icon: 'fa-solid fa-calendar-week' },
      { id: 'flexible', label: 'Flexible / Anytime', description: 'Self-paced works best.', icon: 'fa-solid fa-shuffle' }
    ],
    required: true
  },
  {
    id: 'budget',
    step: 8,
    title: 'What is your budget for learning?',
    subtitle: 'This helps us filter programs within your financial comfort zone.',
    whyWeAsk: 'We want to recommend options you can actually afford—including free resources, scholarships, and payment plans.',
    type: 'single',
    options: [
      { id: 'free', label: 'Free Only', description: 'Only interested in free resources.', icon: 'fa-solid fa-gift' },
      { id: 'low', label: 'Under $500', description: 'Budget-friendly options.', icon: 'fa-solid fa-wallet' },
      { id: 'medium', label: '$500 - $2,000', description: 'Moderate investment.', icon: 'fa-solid fa-credit-card' },
      { id: 'high', label: '$2,000 - $10,000', description: 'Significant investment.', icon: 'fa-solid fa-money-bill-wave' },
      { id: 'premium', label: '$10,000+', description: 'Premium programs / degrees.', icon: 'fa-solid fa-gem' },
      { id: 'flexible', label: 'Flexible / Employer Pays', description: 'Budget is not a concern.', icon: 'fa-solid fa-building-columns' }
    ],
    required: true
  },
  {
    id: 'learningStyle',
    step: 9,
    title: 'How do you learn best?',
    subtitle: 'Select up to 2 learning formats that work best for you.',
    whyWeAsk: 'Matching your learning style to program format dramatically improves retention and completion rates.',
    type: 'multi',
    maxSelections: 2,
    options: [
      { id: 'self-paced', label: 'Self-Paced Online', description: 'Learn at your own speed.', icon: 'fa-solid fa-laptop' },
      { id: 'live-online', label: 'Live Online Classes', description: 'Real-time virtual instruction.', icon: 'fa-solid fa-video' },
      { id: 'in-person', label: 'In-Person Classes', description: 'Traditional classroom setting.', icon: 'fa-solid fa-users' },
      { id: 'hybrid', label: 'Hybrid', description: 'Mix of online and in-person.', icon: 'fa-solid fa-arrows-split-up-and-left' },
      { id: 'project-based', label: 'Project-Based', description: 'Learn by building real projects.', icon: 'fa-solid fa-hammer' },
      { id: 'mentorship', label: '1:1 Mentorship', description: 'Personalized coaching.', icon: 'fa-solid fa-user-tie' }
    ],
    required: true
  },
  {
    id: 'additionalInfo',
    step: 10,
    title: 'Anything else we should know?',
    subtitle: 'Share any additional context—specific goals, constraints, preferences, or questions.',
    whyWeAsk: 'The more context you provide, the more personalized and accurate our recommendations will be.',
    type: 'text',
    placeholder: 'Example: "I work full-time and have a family, so I need flexible scheduling. I\'m particularly interested in cloud computing certifications that are recognized by employers..."',
    required: false
  }
];
