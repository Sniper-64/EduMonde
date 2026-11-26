import { EduMondeCourse } from '../data/courses';

interface CourseCardProps {
  course: EduMondeCourse;
  matchScore?: number;
  onInterested: (course: EduMondeCourse) => void;
  size?: 'small' | 'medium' | 'large';
}

export default function CourseCard({ course, matchScore, onInterested, size = 'medium' }: CourseCardProps) {
  if (size === 'small') {
    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-[#32b5f7] transition-all group">
        <div className="relative h-28 bg-gray-100">
          <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
          {matchScore && (
            <div className="absolute top-2 right-2 bg-[#32b5f7] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {matchScore}%
            </div>
          )}
          {course.price === 0 && (
            <div className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              FREE
            </div>
          )}
        </div>
        <div className="p-3">
          <p className="text-[10px] text-[#32b5f7] font-semibold uppercase tracking-wider mb-1">{course.field}</p>
          <h3 className="text-sm font-bold text-gray-900 leading-tight mb-1 line-clamp-2">{course.title}</h3>
          <p className="text-[11px] text-gray-500 mb-2">{course.school}</p>
          <div className="flex items-center justify-between text-[10px] text-gray-400 mb-3">
            <span><i className="fa-regular fa-clock mr-1"></i>{course.duration}</span>
            <span className="font-bold text-gray-700">{course.priceFormatted}</span>
          </div>
          <button
            onClick={() => onInterested(course)}
            className="w-full py-2 bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-lg text-xs font-semibold hover:shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <i className="fa-regular fa-heart"></i>
            Interested
          </button>
        </div>
      </div>
    );
  }

  if (size === 'large') {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all">
        <div className="flex flex-col md:flex-row">
          <div className="relative w-full md:w-48 h-40 md:h-auto bg-gray-100 flex-shrink-0">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
            {matchScore && (
              <div className="absolute top-3 left-3 bg-[#32b5f7] text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <i className="fa-solid fa-bolt text-[10px]"></i>
                {matchScore}% Match
              </div>
            )}
          </div>
          <div className="flex-1 p-5">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-[10px] text-[#32b5f7] font-bold uppercase tracking-wider mb-1">{course.field}</p>
                <h3 className="text-lg font-bold text-gray-900 leading-tight">{course.title}</h3>
              </div>
              <span className="text-lg font-extrabold text-gray-900 whitespace-nowrap ml-4">{course.priceFormatted}</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">{course.school} • {course.level}</p>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-md flex items-center gap-1">
                <i className="fa-regular fa-clock"></i> {course.duration}
              </span>
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-md flex items-center gap-1">
                <i className="fa-solid fa-laptop"></i> {course.format}
              </span>
              <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-md flex items-center gap-1">
                <i className="fa-regular fa-calendar"></i> {course.nextIntake}
              </span>
              {course.scholarshipAvailable && (
                <span className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded-md flex items-center gap-1">
                  <i className="fa-solid fa-award"></i> Scholarship
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onInterested(course)}
                className="px-5 py-2.5 bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-blue-200 transition-all flex items-center gap-2"
              >
                <i className="fa-regular fa-heart"></i>
                Interested
              </button>
              <div className="flex flex-wrap gap-1">
                {course.skills.slice(0, 3).map((skill, i) => (
                  <span key={i} className="text-[9px] bg-blue-50 text-[#32b5f7] px-1.5 py-0.5 rounded">{skill}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Medium (default)
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-[#32b5f7] transition-all group">
      <div className="relative h-36 bg-gray-100">
        <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
        {matchScore && (
          <div className="absolute top-3 right-3 bg-[#32b5f7] text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {matchScore}% Match
          </div>
        )}
        {course.price === 0 && (
          <div className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            FREE
          </div>
        )}
        {course.scholarshipAvailable && course.price > 0 && (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <i className="fa-solid fa-award text-[8px]"></i> Scholarship
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-[10px] text-[#32b5f7] font-bold uppercase tracking-wider mb-1">{course.field}</p>
        <h3 className="text-sm font-bold text-gray-900 leading-tight mb-1 line-clamp-2">{course.title}</h3>
        <p className="text-xs text-gray-500 mb-2">{course.school}</p>
        <div className="flex items-center gap-3 text-[11px] text-gray-400 mb-3">
          <span><i className="fa-regular fa-clock mr-1"></i>{course.duration}</span>
          <span><i className="fa-solid fa-signal mr-1"></i>{course.level.split(' ')[0]}</span>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {course.skills.slice(0, 3).map((skill, i) => (
            <span key={i} className="text-[9px] bg-blue-50 text-[#32b5f7] px-1.5 py-0.5 rounded">{skill}</span>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="font-bold text-gray-900">{course.priceFormatted}</span>
          <button
            onClick={() => onInterested(course)}
            className="px-4 py-2 bg-gradient-to-r from-[#32b5f7] to-[#0ea5e9] text-white rounded-lg text-xs font-semibold hover:shadow-md transition-all flex items-center gap-1.5"
          >
            <i className="fa-regular fa-heart"></i>
            Interested
          </button>
        </div>
      </div>
    </div>
  );
}
