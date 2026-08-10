// Main JavaScript Module
import {
  getClasses,
  getClassById,
  enrollInClass,
  unenrollFromClass,
  isEnrolled,
  getInstructors,
  getGalleryImages
} from './api.js';

// Mobile Menu Toggle
export const initMobileMenu = () => {
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('header__mobile-menu--active');
      const isActive = mobileMenu.classList.contains('header__mobile-menu--active');
      mobileToggle.textContent = isActive ? '✕' : '☰';
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('header__mobile-menu--active');
        mobileToggle.textContent = '☰';
      }
    });
  }
};

// Create Class Card
export const createClassCard = (classData) => {
  const availableSpots = classData.totalSpots - classData.enrolledStudents;
  const spotsClass = availableSpots > 5 ? 'high' : availableSpots > 2 ? 'medium' : 'low';
  const enrolled = isEnrolled(classData.id);

  return `
    <div class="card class-card">
      <img src="${classData.image}" alt="${classData.name}" class="card__image">
      <div class="card__header">
        <h3 class="card__title">${classData.name}</h3>
        <p class="card__subtitle">${classData.instructor}</p>
      </div>
      <div class="class-card__spots">
        <span class="class-card__spots-info">
          <strong>${classData.enrolledStudents}/${classData.totalSpots}</strong> enrolled
        </span>
        <span class="class-card__spots-available class-card__spots-available--${spotsClass}">
          ${availableSpots} spots left
        </span>
      </div>
      <div class="class-card__schedule">
        <div class="class-card__schedule-item">
          <span>📅</span>
          <span>${classData.schedule}</span>
        </div>
        <div class="class-card__schedule-item">
          <span>⏱️</span>
          <span>${classData.duration}</span>
        </div>
        <div class="class-card__schedule-item">
          <span>📊</span>
          <span>${classData.level}</span>
        </div>
      </div>
      <div class="card__body">
        <p class="card__text">${classData.description}</p>
      </div>
      <div class="card__footer">
        <button 
          class="card__button ${enrolled ? 'card__button--secondary' : ''}" 
          onclick="window.viewClassDetails('${classData.id}')"
        >
          View Details
        </button>
        <button 
          class="card__button ${enrolled ? 'card__button--disabled' : 'card__button--primary'}" 
          onclick="window.handleEnrollment('${classData.id}')"
          ${enrolled ? 'disabled' : ''}
        >
          ${enrolled ? 'Enrolled' : 'Enroll Now'}
        </button>
      </div>
    </div>
  `;
};

// Create Instructor Card
export const createInstructorCard = (instructor) => {
  return `
    <div class="instructor-card">
      <img src="${instructor.image}" alt="${instructor.name}" class="instructor-card__image">
      <h3 class="instructor-card__name">${instructor.name}</h3>
      <p class="instructor-card__specialty">${instructor.specialty}</p>
      <p class="instructor-card__bio">${instructor.bio || ''}</p>
      <div class="instructor-card__social">
        <a href="#" class="instructor-card__social-link">f</a>
        <a href="#" class="instructor-card__social-link">📷</a>
        <a href="#" class="instructor-card__social-link">🐦</a>
      </div>
    </div>
  `;
};

// Load Featured Classes (Home Page)
export const loadFeaturedClasses = async () => {
  const container = document.getElementById('featuredClasses');
  if (!container) return;

  try {
    const classes = await getClasses();
    const featured = classes.slice(0, 3);

    container.innerHTML = featured.map(createClassCard).join('');
  } catch (error) {
    console.error('Error loading featured classes:', error);
    container.innerHTML = '<p class="error-message">Failed to load classes. Please try again later.</p>';
  }
};

// Load Instructors (Home Page)
export const loadInstructors = async () => {
  const container = document.getElementById('instructorsList');
  if (!container) return;

  try {
    const instructors = await getInstructors();
    container.innerHTML = instructors.slice(0, 4).map(createInstructorCard).join('');
  } catch (error) {
    console.error('Error loading instructors:', error);
    container.innerHTML = '<p class="error-message">Failed to load instructors.</p>';
  }
};

// View Class Details Modal
window.viewClassDetails = async (classId) => {
  const modal = document.getElementById('classModal');
  const modalBody = document.getElementById('modalBody');
  
  if (!modal || !modalBody) return;

  try {
    const classData = await getClassById(classId);
    if (!classData) throw new Error('Class not found');

    const availableSpots = classData.totalSpots - classData.enrolledStudents;
    const enrolled = isEnrolled(classData.id);

    modalBody.innerHTML = `
      <div class="class-details">
        <img src="${classData.image}" alt="${classData.name}" class="class-details__image">
        <div class="class-details__header">
          <h3 class="class-details__title">${classData.name}</h3>
          <p class="class-details__instructor">Instructor: ${classData.instructor}</p>
        </div>
        <div class="class-details__info-grid">
          <div class="class-details__info-item">
            <span>📅</span>
            <div>
              <span class="class-details__info-label">Schedule</span>
              <span class="class-details__info-value">${classData.schedule}</span>
            </div>
          </div>
          <div class="class-details__info-item">
            <span>⏱️</span>
            <div>
              <span class="class-details__info-label">Duration</span>
              <span class="class-details__info-value">${classData.duration}</span>
            </div>
          </div>
          <div class="class-details__info-item">
            <span>📊</span>
            <div>
              <span class="class-details__info-label">Level</span>
              <span class="class-details__info-value">${classData.level}</span>
            </div>
          </div>
          <div class="class-details__info-item">
            <span>💰</span>
            <div>
              <span class="class-details__info-label">Price</span>
              <span class="class-details__info-value">$${classData.price}/month</span>
            </div>
          </div>
        </div>
        <div class="class-details__description">
          <h4>About This Class</h4>
          <p>${classData.description}</p>
        </div>
        <div class="class-details__spots">
          <span class="class-details__spots-text">
            <strong>${availableSpots}</strong> spots available out of <strong>${classData.totalSpots}</strong>
          </span>
        </div>
        <div class="class-details__actions">
          <button class="btn btn--outline" onclick="window.closeClassModal()">Close</button>
          <button 
            class="btn ${enrolled ? 'btn--secondary' : 'btn--primary'}" 
            onclick="window.handleEnrollment('${classData.id}')"
            ${enrolled || availableSpots === 0 ? 'disabled' : ''}
          >
            ${enrolled ? 'Already Enrolled' : availableSpots === 0 ? 'Class Full' : 'Enroll Now'}
          </button>
        </div>
      </div>
    `;

    modal.classList.add('modal--active');
  } catch (error) {
    console.error('Error loading class details:', error);
    alert('Failed to load class details. Please try again.');
  }
};

window.closeClassModal = () => {
  const modal = document.getElementById('classModal');
  if (modal) {
    modal.classList.remove('modal--active');
  }
};

// Handle Enrollment
window.handleEnrollment = async (classId) => {
  try {
    const enrolled = isEnrolled(classId);
    
    if (enrolled) {
      const confirm = window.confirm('Are you sure you want to unenroll from this class?');
      if (!confirm) return;
      
      await unenrollFromClass(classId);
      alert('Successfully unenrolled from class!');
    } else {
      await enrollInClass(classId);
      alert('Successfully enrolled in class!');
    }

    // Reload the page to reflect changes
    window.location.reload();
  } catch (error) {
    console.error('Enrollment error:', error);
    alert(error.message || 'Failed to process enrollment. Please try again.');
  }
};

// Close modal when clicking outside
document.addEventListener('click', (e) => {
  const modal = document.getElementById('classModal');
  if (modal && e.target === modal) {
    window.closeClassModal();
  }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    window.closeClassModal();
  }
});

// Gallery Functions
export const initGallery = async () => {
  const gallery = document.getElementById('gallery');
  if (!gallery) return;

  try {
    const images = await getGalleryImages();
    let currentFilter = 'all';
    let currentLightboxIndex = 0;
    let filteredImages = images;

    const renderGallery = () => {
      filteredImages = currentFilter === 'all' 
        ? images 
        : images.filter(img => img.category === currentFilter);

      gallery.innerHTML = filteredImages.map((img, index) => `
        <div class="gallery__item" data-category="${img.category}" onclick="window.openLightbox(${index})">
          <img src="${img.image}" alt="${img.title}" class="gallery__image">
          <div class="gallery__overlay">
            <h3 class="gallery__title">${img.title}</h3>
            <p class="gallery__category">${img.category}</p>
          </div>
          <div class="gallery__icon">🔍</div>
        </div>
      `).join('');
    };

    // Filter buttons
    const filterButtons = document.querySelectorAll('.gallery-filters__button');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('gallery-filters__button--active'));
        btn.classList.add('gallery-filters__button--active');
        currentFilter = btn.dataset.filter;
        renderGallery();
      });
    });

    // Lightbox
    window.openLightbox = (index) => {
      currentLightboxIndex = index;
      showLightboxImage();
      document.getElementById('lightbox').classList.add('lightbox--active');
    };

    const showLightboxImage = () => {
      const img = filteredImages[currentLightboxIndex];
      document.getElementById('lightboxImage').src = img.image;
      document.getElementById('lightboxTitle').textContent = img.title;
      document.getElementById('lightboxCategory').textContent = img.category;
      document.getElementById('lightboxCounter').textContent = 
        `${currentLightboxIndex + 1} / ${filteredImages.length}`;
    };

    document.getElementById('closeLightbox').addEventListener('click', () => {
      document.getElementById('lightbox').classList.remove('lightbox--active');
    });

    document.getElementById('prevImage').addEventListener('click', () => {
      currentLightboxIndex = (currentLightboxIndex - 1 + filteredImages.length) % filteredImages.length;
      showLightboxImage();
    });

    document.getElementById('nextImage').addEventListener('click', () => {
      currentLightboxIndex = (currentLightboxIndex + 1) % filteredImages.length;
      showLightboxImage();
    });

    renderGallery();
  } catch (error) {
    console.error('Error loading gallery:', error);
    gallery.innerHTML = '<p class="error-message">Failed to load gallery.</p>';
  }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  loadFeaturedClasses();
  loadInstructors();
  initGallery();
});

export default {
  createClassCard,
  createInstructorCard,
  initMobileMenu,
  loadFeaturedClasses,
  loadInstructors,
  initGallery
};
