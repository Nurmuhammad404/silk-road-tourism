// Filter and Sort Module for Classes Page
import { getClasses, getInstructors } from './api.js';
import { createClassCard } from './main.js';
import { initPagination } from './pagination.js';

let allClasses = [];
let filteredClasses = [];
let currentFilters = {
  type: '',
  level: '',
  instructor: '',
  search: ''
};
let currentSort = 'name';

// Initialize filters
const initFilters = async () => {
  const classesGrid = document.getElementById('classesGrid');
  if (!classesGrid) return;

  try {
    // Load classes
    allClasses = await getClasses();
    
    // Populate instructor filter
    await populateInstructorFilter();

    // Set up event listeners
    setupFilterListeners();
    
    // Apply initial filters
    applyFilters();
  } catch (error) {
    console.error('Error initializing filters:', error);
    classesGrid.innerHTML = '<p class="error-message">Failed to load classes. Please try again.</p>';
  }
};

// Populate instructor filter dropdown
const populateInstructorFilter = async () => {
  const instructorSelect = document.getElementById('filterInstructor');
  if (!instructorSelect) return;

  try {
    const instructors = await getInstructors();
    const uniqueInstructors = [...new Set(allClasses.map(c => c.instructor))];
    
    uniqueInstructors.forEach(instructor => {
      const option = document.createElement('option');
      option.value = instructor;
      option.textContent = instructor;
      instructorSelect.appendChild(option);
    });
  } catch (error) {
    console.error('Error populating instructor filter:', error);
  }
};

// Setup filter event listeners
const setupFilterListeners = () => {
  // Filter inputs
  document.getElementById('filterType')?.addEventListener('change', (e) => {
    currentFilters.type = e.target.value;
  });

  document.getElementById('filterLevel')?.addEventListener('change', (e) => {
    currentFilters.level = e.target.value;
  });

  document.getElementById('filterInstructor')?.addEventListener('change', (e) => {
    currentFilters.instructor = e.target.value;
  });

  document.getElementById('searchClasses')?.addEventListener('input', (e) => {
    currentFilters.search = e.target.value.toLowerCase();
  });

  // Apply filters button
  document.getElementById('applyFilters')?.addEventListener('click', () => {
    applyFilters();
  });

  // Reset filters button
  document.getElementById('resetFilters')?.addEventListener('click', () => {
    resetFilters();
  });

  // Sort dropdown
  document.getElementById('sortBy')?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    applyFilters();
  });

  // Enter key on search
  document.getElementById('searchClasses')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      applyFilters();
    }
  });
};

// Apply filters
const applyFilters = () => {
  // Start with all classes
  filteredClasses = [...allClasses];

  // Apply type filter
  if (currentFilters.type) {
    filteredClasses = filteredClasses.filter(c => c.type === currentFilters.type);
  }

  // Apply level filter
  if (currentFilters.level) {
    filteredClasses = filteredClasses.filter(c => c.level === currentFilters.level);
  }

  // Apply instructor filter
  if (currentFilters.instructor) {
    filteredClasses = filteredClasses.filter(c => c.instructor === currentFilters.instructor);
  }

  // Apply search filter
  if (currentFilters.search) {
    filteredClasses = filteredClasses.filter(c => 
      c.name.toLowerCase().includes(currentFilters.search) ||
      c.description.toLowerCase().includes(currentFilters.search) ||
      c.instructor.toLowerCase().includes(currentFilters.search)
    );
  }

  // Apply sort
  sortClasses();

  // Update results count
  updateResultsCount();

  // Initialize pagination with filtered results
  initPagination(filteredClasses);
};

// Sort classes
const sortClasses = () => {
  switch (currentSort) {
    case 'name':
      filteredClasses.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'date':
      // Sort by schedule (simplified - you might want to parse actual dates)
      filteredClasses.sort((a, b) => a.schedule.localeCompare(b.schedule));
      break;
    case 'spots':
      filteredClasses.sort((a, b) => {
        const spotsA = a.totalSpots - a.enrolledStudents;
        const spotsB = b.totalSpots - b.enrolledStudents;
        return spotsB - spotsA; // More spots first
      });
      break;
    case 'level':
      const levelOrder = { beginner: 1, intermediate: 2, advanced: 3 };
      filteredClasses.sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
      break;
    default:
      break;
  }
};

// Reset all filters
const resetFilters = () => {
  // Reset filter values
  currentFilters = {
    type: '',
    level: '',
    instructor: '',
    search: ''
  };
  currentSort = 'name';

  // Reset form inputs
  document.getElementById('filterType').value = '';
  document.getElementById('filterLevel').value = '';
  document.getElementById('filterInstructor').value = '';
  document.getElementById('searchClasses').value = '';
  document.getElementById('sortBy').value = 'name';

  // Reapply filters (will show all)
  applyFilters();
};

// Update results count
const updateResultsCount = () => {
  const resultsCount = document.getElementById('resultsCount');
  if (resultsCount) {
    resultsCount.textContent = filteredClasses.length;
  }
};

// Render classes to grid
export const renderClasses = (classes, container) => {
  if (!container) return;

  if (classes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">🔍</div>
        <h3 class="empty-state__title">No Classes Found</h3>
        <p class="empty-state__text">Try adjusting your filters or search terms.</p>
        <button class="empty-state__button" onclick="document.getElementById('resetFilters').click()">
          Reset Filters
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = classes.map(createClassCard).join('');
};

// Check URL parameters for filters
const checkURLParams = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const type = urlParams.get('type');
  
  if (type) {
    currentFilters.type = type;
    const filterType = document.getElementById('filterType');
    if (filterType) {
      filterType.value = type;
    }
  }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  checkURLParams();
  initFilters();
});

export { initFilters, applyFilters, filteredClasses };