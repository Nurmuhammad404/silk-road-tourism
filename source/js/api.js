// API Module - Data Management
// Data is loaded via fetch() calls to local JSON "endpoints" (public/data/*.json),
// with a bundled fallback so the app keeps working offline or if a request fails.

const DATA_ENDPOINTS = {
  classes: 'data/classes.json',
  instructors: 'data/instructors.json',
  gallery: 'data/gallery.json'
};

// Error Handler
const handleError = (error, context) => {
  console.error(`Error in ${context}:`, error);
  throw new Error(`Failed to ${context}: ${error.message}`);
};

// Fallback data (used if the fetch request fails, e.g. offline or opened via file://)
const fallbackClasses = [
  {
    id: '1',
    name: 'Ballet Fundamentals',
    type: 'ballet',
    level: 'beginner',
    instructor: 'Sarah Johnson',
    instructorId: '1',
    description: 'Learn the foundational techniques of classical ballet in a supportive environment.',
    schedule: 'Monday & Wednesday, 6:00 PM - 7:30 PM',
    duration: '90 minutes',
    totalSpots: 15,
    enrolledStudents: 12,
    price: 120,
    image: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800&h=600&fit=crop'
  },
  {
    id: '2',
    name: 'Hip Hop Basics',
    type: 'hip-hop',
    level: 'beginner',
    instructor: 'Marcus Williams',
    instructorId: '2',
    description: 'Get down with the fundamentals of hip hop dance and urban choreography.',
    schedule: 'Tuesday & Thursday, 7:00 PM - 8:30 PM',
    duration: '90 minutes',
    totalSpots: 20,
    enrolledStudents: 18,
    price: 100,
    image: 'https://images.unsplash.com/photo-1547153760-18fc9498041d?w=800&h=600&fit=crop'
  },
  {
    id: '3',
    name: 'Contemporary Dance',
    type: 'contemporary',
    level: 'intermediate',
    instructor: 'Emma Davis',
    instructorId: '3',
    description: 'Express yourself through fluid movements and emotional storytelling.',
    schedule: 'Monday, Wednesday & Friday, 5:00 PM - 6:30 PM',
    duration: '90 minutes',
    totalSpots: 12,
    enrolledStudents: 8,
    price: 150,
    image: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=800&h=600&fit=crop'
  },
  {
    id: '4',
    name: 'Salsa Dancing',
    type: 'salsa',
    level: 'beginner',
    instructor: 'Carlos Rodriguez',
    instructorId: '4',
    description: 'Learn the passionate rhythms and partner work of salsa dance.',
    schedule: 'Tuesday & Saturday, 8:00 PM - 9:30 PM',
    duration: '90 minutes',
    totalSpots: 16,
    enrolledStudents: 14,
    price: 110,
    image: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800&h=600&fit=crop'
  },
  {
    id: '5',
    name: 'Advanced Ballet',
    type: 'ballet',
    level: 'advanced',
    instructor: 'Sarah Johnson',
    instructorId: '1',
    description: 'Refine your technique with complex combinations and variations.',
    schedule: 'Monday, Wednesday & Friday, 7:30 PM - 9:00 PM',
    duration: '90 minutes',
    totalSpots: 10,
    enrolledStudents: 9,
    price: 180,
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=600&fit=crop'
  },
  {
    id: '6',
    name: 'Jazz Fusion',
    type: 'jazz',
    level: 'intermediate',
    instructor: 'Lisa Chen',
    instructorId: '5',
    description: 'Combine classic jazz techniques with modern styles.',
    schedule: 'Thursday & Saturday, 6:00 PM - 7:30 PM',
    duration: '90 minutes',
    totalSpots: 15,
    enrolledStudents: 11,
    price: 130,
    image: 'https://images.unsplash.com/photo-1545224144-b38cd309ef69?w=800&h=600&fit=crop'
  }
];

const fallbackInstructors = [
  {
    id: '1',
    name: 'Sarah Johnson',
    specialty: 'Ballet & Contemporary',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop',
    bio: '15 years of professional dance experience'
  },
  {
    id: '2',
    name: 'Marcus Williams',
    specialty: 'Hip Hop & Street Dance',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
    bio: 'Award-winning choreographer'
  },
  {
    id: '3',
    name: 'Emma Davis',
    specialty: 'Contemporary & Modern',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop',
    bio: 'Former principal dancer'
  },
  {
    id: '4',
    name: 'Carlos Rodriguez',
    specialty: 'Latin & Ballroom',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop',
    bio: 'International competition champion'
  }
];

const fallbackGallery = [
  {
    id: '1',
    title: 'Ballet Performance',
    category: 'performances',
    image: 'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?w=600&h=800&fit=crop'
  },
  {
    id: '2',
    title: 'Hip Hop Class',
    category: 'classes',
    image: 'https://images.unsplash.com/photo-1547153760-18fc9498041d?w=900&h=500&fit=crop'
  },
  {
    id: '3',
    title: 'Contemporary Solo',
    category: 'performances',
    image: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=700&h=700&fit=crop'
  },
  {
    id: '4',
    title: 'Studio Interior',
    category: 'studio',
    image: 'https://images.unsplash.com/photo-1545224144-b38cd309ef69?w=1200&h=650&fit=crop'
  },
  {
    id: '5',
    title: 'Group Class',
    category: 'classes',
    image: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=500&h=900&fit=crop'
  },
  {
    id: '6',
    title: 'Annual Recital',
    category: 'events',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=550&fit=crop'
  }
];

// Fetch a JSON "endpoint", falling back to bundled data if the request fails
// (e.g. the page was opened via file:// or the network is unavailable)
const fetchJSON = async (path, fallback) => {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Request to ${path} failed with status ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn(`Falling back to bundled data for ${path}:`, error.message);
    // Deep-clone so the shared fallback constants are never mutated by callers
    // (e.g. enrollInClass updating enrolledStudents on the cached copy).
    return JSON.parse(JSON.stringify(fallback));
  }
};

// In-memory caches so enrollment counts stay consistent across calls
let classesCache = null;
let instructorsCache = null;
let galleryCache = null;

// Test-only helper to reset caches between test cases
export const __resetCache = () => {
  classesCache = null;
  instructorsCache = null;
  galleryCache = null;
};

const loadClasses = async () => {
  if (!classesCache) {
    classesCache = await fetchJSON(DATA_ENDPOINTS.classes, fallbackClasses);
  }
  return classesCache;
};

// Classes API
export const getClasses = async () => {
  return loadClasses();
};

export const getClassById = async (id) => {
  const classes = await loadClasses();
  return classes.find((c) => c.id === id) ?? null;
};

export const enrollInClass = async (classId, userId = 'user1') => {
  try {
    const classData = await getClassById(classId);

    if (!classData) {
      throw new Error('Class not found');
    }

    if (classData.enrolledStudents >= classData.totalSpots) {
      throw new Error('Class is full');
    }

    // Check if already enrolled
    const enrollments = getEnrollments();
    if (enrollments.some((e) => e.classId === classId)) {
      throw new Error('Already enrolled in this class');
    }

    // Save enrollment to localStorage
    const enrollment = {
      id: Date.now().toString(),
      classId,
      userId,
      enrolledAt: new Date().toISOString()
    };

    enrollments.push(enrollment);
    localStorage.setItem('enrollments', JSON.stringify(enrollments));

    // Update cached class's enrolled count
    classData.enrolledStudents += 1;

    return enrollment;
  } catch (error) {
    handleError(error, 'enroll in class');
  }
};

export const unenrollFromClass = async (classId) => {
  try {
    const enrollments = getEnrollments();
    const updatedEnrollments = enrollments.filter((e) => e.classId !== classId);
    localStorage.setItem('enrollments', JSON.stringify(updatedEnrollments));

    // Update cached class's enrolled count
    const classData = await getClassById(classId);
    if (classData && classData.enrolledStudents > 0) {
      classData.enrolledStudents -= 1;
    }

    return true;
  } catch (error) {
    handleError(error, 'unenroll from class');
  }
};

export const getEnrollments = () => {
  try {
    const stored = localStorage.getItem('enrollments');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading enrollments:', error);
    return [];
  }
};

export const getEnrolledClasses = async () => {
  try {
    const enrollments = getEnrollments();
    const classes = await getClasses();

    const enrolledClassIds = enrollments.map((e) => e.classId);
    return classes.filter((c) => enrolledClassIds.includes(c.id));
  } catch (error) {
    handleError(error, 'get enrolled classes');
  }
};

export const isEnrolled = (classId) => {
  const enrollments = getEnrollments();
  return enrollments.some((e) => e.classId === classId);
};

// Instructors API
export const getInstructors = async () => {
  if (!instructorsCache) {
    instructorsCache = await fetchJSON(DATA_ENDPOINTS.instructors, fallbackInstructors);
  }
  return instructorsCache;
};

// Gallery API
export const getGalleryImages = async () => {
  if (!galleryCache) {
    galleryCache = await fetchJSON(DATA_ENDPOINTS.gallery, fallbackGallery);
  }
  return galleryCache;
};

export default {
  getClasses,
  getClassById,
  enrollInClass,
  unenrollFromClass,
  getEnrollments,
  getEnrolledClasses,
  isEnrolled,
  getInstructors,
  getGalleryImages
};
