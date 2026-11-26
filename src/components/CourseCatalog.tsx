import { useState, useMemo } from 'react';
import { edumondeCourses, EduMondeCourse } from '../data/courses';
import CourseCard from './CourseCard';

interface CourseCatalogProps {
  onInterested: (course: EduMondeCourse) => void;
}

const FIELDS = [
  'All',
  'Technology & Software',
  'Data & Analytics',
  'Cybersecurity',
  'Business & Management',
  'Marketing & Growth',
  'Design & Creative',
  'Healthcare',
  'Finance & Accounting',
  'Languages',
  'Engineering',
  'Education & Teaching',
];

const PRICE_FILTERS = [
  { label: 'All Prices', min: -1, max: Infinity },
  { label: 'Free', min: 0, max: 0 },
  { label: 'Under 500 DT', min: 1, max: 500 },
  { label: '500 - 1000 DT', min: 500, max: 1000 },
  { label: '1000 - 2000 DT', min: 1000, max: 2000 },
  { label: '2000+ DT', min: 2000, max: Infinity },
];

const LEVEL_FILTERS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

export default function CourseCatalog({ onInterested }: CourseCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedField, setSelectedField] = useState('All');
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'duration'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredCourses = useMemo(() => {
    let courses = [...edumondeCourses];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      courses = courses.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.field.toLowerCase().includes(q) ||
        c.skills.some(s => s.toLowerCase().includes(q)) ||
        c.careerOutcomes.some(o => o.toLowerCase().includes(q)) ||
        c.matchTags.some(t => t.includes(q)) ||
        c.id.toLowerCase().includes(q)
      );
    }

    // Field filter
    if (selectedField !== 'All') {
      courses = courses.filter(c => c.field === selectedField);
    }

    // Price filter
    const priceFilter = PRICE_FILTERS[selectedPrice];
    if (priceFilter.min >= 0) {
      courses = courses.filter(c => c.price >= priceFilter.min && c.price <= priceFilter.max);
    }

    // Level filter
    if (selectedLevel !== 'All Levels') {
      courses = courses.filter(c => c.level.toLowerCase().includes(selectedLevel.toLowerCase()));
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        courses.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        courses.sort((a, b) => b.price - a.price);
        break;
      case 'duration':
        courses.sort((a, b) => {
          const dA = parseInt(a.duration) || 0;
          const dB = parseInt(b.duration) || 0;
          return dA - dB;
        });
        break;
    }

    return courses;
  }, [searchQuery, selectedField, selectedPrice, selectedLevel, sortBy]);

  const freeCount = edumondeCourses.filter(c => c.price === 0).length;
  const scholarshipCount = edumondeCourses.filter(c => c.scholarshipAvailable).length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <i className="fa-solid fa-book-open text-[#32b5f7]"></i>
            All EduMonde Courses
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {edumondeCourses.length} courses available • {freeCount} free • {scholarshipCount} with scholarships
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${viewMode === 'grid' ? 'bg-[#32b5f7] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <i className="fa-solid fa-grid-2"></i>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-[#32b5f7] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            <i className="fa-solid fa-list"></i>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-5">
        <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search courses by name, skill, career, or field..."
          className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] focus:ring-2 focus:ring-[#32b5f7]/20 transition-all shadow-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Field Filter */}
        <div className="flex-1 min-w-[180px]">
          <select
            value={selectedField}
            onChange={(e) => setSelectedField(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] shadow-sm"
          >
            {FIELDS.map(f => (
              <option key={f} value={f}>{f === 'All' ? 'All Fields' : f}</option>
            ))}
          </select>
        </div>

        {/* Price Filter */}
        <div className="min-w-[150px]">
          <select
            value={selectedPrice}
            onChange={(e) => setSelectedPrice(parseInt(e.target.value))}
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] shadow-sm"
          >
            {PRICE_FILTERS.map((f, i) => (
              <option key={i} value={i}>{f.label}</option>
            ))}
          </select>
        </div>

        {/* Level Filter */}
        <div className="min-w-[130px]">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] shadow-sm"
          >
            {LEVEL_FILTERS.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="min-w-[140px]">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'relevance' | 'price-low' | 'price-high' | 'duration')}
            className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#32b5f7] shadow-sm"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-low">Price: Low → High</option>
            <option value="price-high">Price: High → Low</option>
            <option value="duration">Duration: Shortest</option>
          </select>
        </div>
      </div>

      {/* Quick Field Tags */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FIELDS.map(f => (
          <button
            key={f}
            onClick={() => setSelectedField(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedField === f
                ? 'bg-[#32b5f7] text-white shadow-md shadow-blue-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-[#32b5f7] hover:text-[#32b5f7]'
            }`}
          >
            {f === 'All' ? 'All' : f}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          Showing <strong className="text-gray-900">{filteredCourses.length}</strong> of {edumondeCourses.length} courses
          {searchQuery && <span> for "<strong>{searchQuery}</strong>"</span>}
        </p>
      </div>

      {/* Course Grid / List */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <i className="fa-solid fa-magnifying-glass text-4xl text-gray-300 mb-4 block"></i>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No courses found</h3>
          <p className="text-sm text-gray-500 mb-4">Try adjusting your search or filters</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedField('All'); setSelectedPrice(0); setSelectedLevel('All Levels'); }}
            className="px-4 py-2 bg-[#32b5f7] text-white rounded-lg text-sm font-medium hover:bg-[#1da1e0] transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-4">
          {filteredCourses.map(course => (
            <CourseCard key={course.id} course={course} onInterested={onInterested} size="large" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map(course => (
            <CourseCard key={course.id} course={course} onInterested={onInterested} size="medium" />
          ))}
        </div>
      )}
    </div>
  );
}
