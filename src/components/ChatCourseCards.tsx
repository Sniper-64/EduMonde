import { EduMondeCourse, edumondeCourses } from '../data/courses';

interface ChatCourseCardsProps {
  messageContent: string;
  onInterested: (course: EduMondeCourse) => void;
}

export function extractCoursesFromMessage(content: string): EduMondeCourse[] {
  const idMatches = content.match(/EDM-[A-Z]+-\d{3}/g) || [];
  const unique = [...new Set(idMatches)];
  const courses: EduMondeCourse[] = [];
  
  for (const id of unique) {
    const course = edumondeCourses.find(c => c.id === id);
    if (course) courses.push(course);
  }
  
  return courses;
}

export default function ChatCourseCards({ messageContent, onInterested }: ChatCourseCardsProps) {
  const courses = extractCoursesFromMessage(messageContent);
  
  if (courses.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-1.5">
        <i className="fa-solid fa-graduation-cap"></i>
        Recommended EduMonde Courses ({courses.length})
      </p>
      {courses.map(course => (
        <div
          key={course.id}
          className="bg-gradient-to-r from-blue-50 to-white border border-blue-100 rounded-xl p-3 hover:shadow-md transition-all"
        >
          <div className="flex gap-3">
            <img
              src={course.image}
              alt={course.title}
              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] text-[#32b5f7] font-bold uppercase tracking-wider">{course.id}</p>
                  <h4 className="text-sm font-bold text-gray-900 leading-tight line-clamp-1">{course.title}</h4>
                  <p className="text-[11px] text-gray-500">{course.school}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                  <i className="fa-regular fa-clock"></i> {course.duration}
                </span>
                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                  <i className="fa-solid fa-laptop"></i> {course.format.split(' ')[0]}
                </span>
                <span className="text-[10px] font-bold text-gray-800">{course.priceFormatted}</span>
                {course.scholarshipAvailable && (
                  <span className="text-[10px] text-green-600 flex items-center gap-0.5">
                    <i className="fa-solid fa-award"></i> Scholarship
                  </span>
                )}
              </div>
              <div className="mt-2">
                <button
                  onClick={() => onInterested(course)}
                  className="px-4 py-1.5 bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-lg text-[11px] font-semibold hover:shadow-md hover:shadow-blue-200 transition-all flex items-center gap-1.5"
                >
                  <i className="fa-regular fa-heart text-[10px]"></i>
                  Interested — View Details
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
