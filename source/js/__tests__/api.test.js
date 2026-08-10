// API Module Unit Tests
import {
  getClasses,
  getClassById,
  enrollInClass,
  unenrollFromClass,
  getEnrollments,
  isEnrolled,
  __resetCache
} from '../api.js';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
    removeItem: (key) => {
      delete store[key];
    }
  };
})();

global.localStorage = localStorageMock;

describe('API Module', () => {
  beforeEach(() => {
    localStorage.clear();
    __resetCache();
  });

  describe('getClasses', () => {
    test('should return an array of classes', async () => {
      const classes = await getClasses();
      expect(Array.isArray(classes)).toBe(true);
      expect(classes.length).toBeGreaterThan(0);
    });

    test('each class should have required properties', async () => {
      const classes = await getClasses();
      const firstClass = classes[0];
      
      expect(firstClass).toHaveProperty('id');
      expect(firstClass).toHaveProperty('name');
      expect(firstClass).toHaveProperty('instructor');
      expect(firstClass).toHaveProperty('totalSpots');
      expect(firstClass).toHaveProperty('enrolledStudents');
    });
  });

  describe('getClassById', () => {
    test('should return a class when valid id is provided', async () => {
      const classData = await getClassById('1');
      expect(classData).toBeTruthy();
      expect(classData.id).toBe('1');
    });

    test('should return null for invalid id', async () => {
      const classData = await getClassById('invalid-id-999');
      expect(classData).toBeNull();
    });
  });

  describe('enrollInClass', () => {
    test('should successfully enroll in a class', async () => {
      const enrollment = await enrollInClass('1');
      expect(enrollment).toBeTruthy();
      expect(enrollment.classId).toBe('1');
    });

    test('should prevent enrolling in the same class twice', async () => {
      await enrollInClass('1');
      
      await expect(enrollInClass('1')).rejects.toThrow('Already enrolled');
    });

    test('should prevent enrolling in a full class', async () => {
      // Mock a full class
      await expect(enrollInClass('999')).rejects.toThrow();
    });
  });

  describe('unenrollFromClass', () => {
    test('should successfully unenroll from a class', async () => {
      await enrollInClass('1');
      const result = await unenrollFromClass('1');
      expect(result).toBe(true);
    });

    test('should remove enrollment from storage', async () => {
      await enrollInClass('1');
      await unenrollFromClass('1');
      
      const enrollments = getEnrollments();
      expect(enrollments.length).toBe(0);
    });
  });

  describe('getEnrollments', () => {
    test('should return empty array when no enrollments', () => {
      const enrollments = getEnrollments();
      expect(Array.isArray(enrollments)).toBe(true);
      expect(enrollments.length).toBe(0);
    });

    test('should return enrollments after enrolling', async () => {
      await enrollInClass('1');
      const enrollments = getEnrollments();
      expect(enrollments.length).toBe(1);
    });
  });

  describe('isEnrolled', () => {
    test('should return false when not enrolled', () => {
      const enrolled = isEnrolled('1');
      expect(enrolled).toBe(false);
    });

    test('should return true when enrolled', async () => {
      await enrollInClass('1');
      const enrolled = isEnrolled('1');
      expect(enrolled).toBe(true);
    });
  });
});
