// Pagination Module
import { renderClasses } from './filter.js';

const ITEMS_PER_PAGE = 10;
let currentPage = 1;
let totalPages = 1;
let paginatedData = [];

// Initialize pagination
export const initPagination = (data) => {
  paginatedData = data;
  totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
  currentPage = 1;

  renderPage();
  renderPaginationControls();
};

// Render current page
const renderPage = () => {
  const classesGrid = document.getElementById('classesGrid');
  if (!classesGrid) return;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const pageData = paginatedData.slice(startIndex, endIndex);

  renderClasses(pageData, classesGrid);

  // Scroll to top of results
  const classesPage = document.querySelector('.classes-page');
  if (classesPage) {
    classesPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

// Render pagination controls
const renderPaginationControls = () => {
  const paginationContainer = document.getElementById('pagination');
  if (!paginationContainer) return;

  // If only one page or no data, hide pagination
  if (totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  let paginationHTML = '';

  // Previous button
  paginationHTML += `
    <button 
      class="pagination__button ${currentPage === 1 ? 'pagination__button--disabled' : ''}"
      onclick="window.goToPage(${currentPage - 1})"
      ${currentPage === 1 ? 'disabled' : ''}
    >
      ‹ Previous
    </button>
  `;

  // Page numbers
  const pageNumbers = getPageNumbers();
  pageNumbers.forEach(page => {
    if (page === '...') {
      paginationHTML += '<span class="pagination__button pagination__button--disabled">...</span>';
    } else {
      paginationHTML += `
        <button 
          class="pagination__button ${page === currentPage ? 'pagination__button--active' : ''}"
          onclick="window.goToPage(${page})"
        >
          ${page}
        </button>
      `;
    }
  });

  // Next button
  paginationHTML += `
    <button 
      class="pagination__button ${currentPage === totalPages ? 'pagination__button--disabled' : ''}"
      onclick="window.goToPage(${currentPage + 1})"
      ${currentPage === totalPages ? 'disabled' : ''}
    >
      Next ›
    </button>
  `;

  paginationContainer.innerHTML = paginationHTML;
};

// Get page numbers to display (with ellipsis for large page counts)
const getPageNumbers = () => {
  const pages = [];
  const maxPagesToShow = 7;

  if (totalPages <= maxPagesToShow) {
    // Show all pages if total is small
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);

    if (currentPage > 3) {
      pages.push('...');
    }

    // Show pages around current page
    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    // Always show last page
    pages.push(totalPages);
  }

  return pages;
};

// Go to specific page
window.goToPage = (page) => {
  if (page < 1 || page > totalPages || page === currentPage) {
    return;
  }

  currentPage = page;
  renderPage();
  renderPaginationControls();
};

// Go to first page
export const goToFirstPage = () => {
  window.goToPage(1);
};

// Go to last page
export const goToLastPage = () => {
  window.goToPage(totalPages);
};

// Get current page info
export const getCurrentPageInfo = () => {
  return {
    currentPage,
    totalPages,
    itemsPerPage: ITEMS_PER_PAGE,
    totalItems: paginatedData.length,
    startIndex: (currentPage - 1) * ITEMS_PER_PAGE,
    endIndex: Math.min(currentPage * ITEMS_PER_PAGE, paginatedData.length)
  };
};

export default {
  initPagination,
  goToFirstPage,
  goToLastPage,
  getCurrentPageInfo
};
