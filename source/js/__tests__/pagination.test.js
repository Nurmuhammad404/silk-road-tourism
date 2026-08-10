// Pagination Module Unit Tests
import { initPagination, getCurrentPageInfo, goToFirstPage, goToLastPage } from '../pagination.js';

// Mock DOM elements
document.body.innerHTML = `
  <div id="classesGrid"></div>
  <div id="pagination"></div>
`;

describe('Pagination Module', () => {
  const mockData = Array.from({ length: 25 }, (_, i) => ({
    id: `${i + 1}`,
    name: `Class ${i + 1}`
  }));

  beforeEach(() => {
    document.getElementById('classesGrid').innerHTML = '';
    document.getElementById('pagination').innerHTML = '';
  });

  describe('initPagination', () => {
    test('should initialize pagination with correct number of pages', () => {
      initPagination(mockData);
      const pageInfo = getCurrentPageInfo();
      
      expect(pageInfo.totalPages).toBe(3); // 25 items / 10 per page = 3 pages
      expect(pageInfo.currentPage).toBe(1);
    });

    test('should handle empty data', () => {
      initPagination([]);
      const pageInfo = getCurrentPageInfo();
      
      expect(pageInfo.totalPages).toBe(0);
    });
  });

  describe('getCurrentPageInfo', () => {
    test('should return correct page information', () => {
      initPagination(mockData);
      const pageInfo = getCurrentPageInfo();
      
      expect(pageInfo).toHaveProperty('currentPage');
      expect(pageInfo).toHaveProperty('totalPages');
      expect(pageInfo).toHaveProperty('itemsPerPage');
      expect(pageInfo).toHaveProperty('totalItems');
      expect(pageInfo.totalItems).toBe(25);
    });

    test('should calculate correct start and end indices', () => {
      initPagination(mockData);
      const pageInfo = getCurrentPageInfo();
      
      expect(pageInfo.startIndex).toBe(0);
      expect(pageInfo.endIndex).toBe(10);
    });
  });

  describe('goToFirstPage', () => {
    test('should navigate to first page', () => {
      initPagination(mockData);
      window.goToPage(3); // Go to page 3
      goToFirstPage();
      
      const pageInfo = getCurrentPageInfo();
      expect(pageInfo.currentPage).toBe(1);
    });
  });

  describe('goToLastPage', () => {
    test('should navigate to last page', () => {
      initPagination(mockData);
      goToLastPage();
      
      const pageInfo = getCurrentPageInfo();
      expect(pageInfo.currentPage).toBe(3);
    });
  });

  describe('goToPage', () => {
    test('should not navigate beyond boundaries', () => {
      initPagination(mockData);
      
      window.goToPage(0); // Try to go before first page
      let pageInfo = getCurrentPageInfo();
      expect(pageInfo.currentPage).toBe(1);
      
      window.goToPage(999); // Try to go beyond last page
      pageInfo = getCurrentPageInfo();
      expect(pageInfo.currentPage).toBe(1); // Should stay on current page
    });

    test('should navigate to valid pages', () => {
      initPagination(mockData);
      
      window.goToPage(2);
      const pageInfo = getCurrentPageInfo();
      expect(pageInfo.currentPage).toBe(2);
    });
  });

  describe('Items per page', () => {
    test('should display correct number of items on first page', () => {
      initPagination(mockData);
      const pageInfo = getCurrentPageInfo();
      
      const itemsOnPage = pageInfo.endIndex - pageInfo.startIndex;
      expect(itemsOnPage).toBe(10);
    });

    test('should handle last page with fewer items', () => {
      initPagination(mockData);
      goToLastPage();
      
      const pageInfo = getCurrentPageInfo();
      const itemsOnPage = pageInfo.endIndex - pageInfo.startIndex;
      expect(itemsOnPage).toBe(5); // 25 % 10 = 5 items on last page
    });
  });
});
