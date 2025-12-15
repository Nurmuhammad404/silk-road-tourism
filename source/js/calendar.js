// Calendar Module
import { getEnrolledClasses } from './api.js';
import { createClassCard } from './main.js';

class Calendar {
  constructor() {
    this.currentDate = new Date();
    this.selectedDate = null;
    this.enrolledClasses = [];
    this.classSchedule = {};
    
    this.calendarEl = document.getElementById('calendar');
    if (!this.calendarEl) return;

    this.init();
  }

  async init() {
    try {
      // Load enrolled classes
      this.enrolledClasses = await getEnrolledClasses();
      
      // Build class schedule map
      this.buildClassSchedule();
      
      // Render calendar
      this.render();
      
      // Load enrolled classes grid
      this.renderEnrolledClasses();
      
      // Setup event listeners
      this.setupEventListeners();
    } catch (error) {
      console.error('Error initializing calendar:', error);
    }
  }

  buildClassSchedule() {
    // Parse class schedules and map to dates
    // For demo purposes, we'll assign classes to upcoming dates
    this.classSchedule = {};
    
    const today = new Date();
    this.enrolledClasses.forEach((classData, index) => {
      // Parse schedule (e.g., "Monday & Wednesday")
      const days = this.parseDays(classData.schedule);
      
      // Find next 4 occurrences
      for (let i = 0; i < 28; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (days.includes(dayName)) {
          const dateKey = this.getDateKey(date);
          if (!this.classSchedule[dateKey]) {
            this.classSchedule[dateKey] = [];
          }
          this.classSchedule[dateKey].push(classData);
        }
      }
    });
  }

  parseDays(scheduleString) {
    const days = [];
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    dayNames.forEach(day => {
      if (scheduleString.includes(day)) {
        days.push(day);
      }
    });
    
    return days;
  }

  getDateKey(date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  }

  setupEventListeners() {
    // Month navigation
    document.getElementById('prevMonth')?.addEventListener('click', () => {
      this.currentDate.setMonth(this.currentDate.getMonth() - 1);
      this.render();
    });

    document.getElementById('nextMonth')?.addEventListener('click', () => {
      this.currentDate.setMonth(this.currentDate.getMonth() + 1);
      this.render();
    });
  }

  render() {
    this.renderHeader();
    this.renderDays();
  }

  renderHeader() {
    const monthEl = document.getElementById('currentMonth');
    if (!monthEl) return;

    const monthName = this.currentDate.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
    monthEl.textContent = monthName;
  }

  renderDays() {
    const daysContainer = document.getElementById('calendarDays');
    if (!daysContainer) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Get today's date for comparison
    const today = new Date();
    const todayKey = this.getDateKey(today);

    let daysHTML = '';

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      daysHTML += '<div class="calendar__day calendar__day--disabled"></div>';
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateKey = this.getDateKey(date);
      const isToday = dateKey === todayKey;
      const hasClasses = this.classSchedule[dateKey] && this.classSchedule[dateKey].length > 0;
      const isSelected = this.selectedDate && this.getDateKey(this.selectedDate) === dateKey;

      let classes = 'calendar__day';
      if (isToday) classes += ' calendar__day--today';
      if (hasClasses) classes += ' calendar__day--has-class';
      if (isSelected) classes += ' calendar__day--selected';

      daysHTML += `
        <div class="${classes}" data-date="${dateKey}" onclick="window.selectCalendarDate('${dateKey}')">
          ${day}
        </div>
      `;
    }

    daysContainer.innerHTML = daysHTML;
  }

  selectDate(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    this.selectedDate = new Date(year, month, day);
    
    this.render();
    this.renderClassesForDate(dateKey);
  }

  renderClassesForDate(dateKey) {
    const classList = document.getElementById('classList');
    const selectedDateEl = document.getElementById('selectedDate');
    
    if (!classList || !selectedDateEl) return;

    const date = new Date();
    const [year, month, day] = dateKey.split('-').map(Number);
    date.setFullYear(year);
    date.setMonth(month);
    date.setDate(day);

    selectedDateEl.textContent = date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const classes = this.classSchedule[dateKey] || [];

    if (classes.length === 0) {
      classList.innerHTML = '<p class="calendar__empty">No classes scheduled for this day</p>';
      return;
    }

    classList.innerHTML = classes.map(classData => `
      <div class="calendar__class-item">
        <div class="calendar__class-name">${classData.name}</div>
        <div class="calendar__class-time">${classData.schedule} • ${classData.duration}</div>
      </div>
    `).join('');
  }

  async renderEnrolledClasses() {
    const container = document.getElementById('enrolledClasses');
    if (!container) return;

    if (this.enrolledClasses.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">📅</div>
          <h3 class="empty-state__title">No Enrolled Classes</h3>
          <p class="empty-state__text">You haven't enrolled in any classes yet.</p>
          <a href="classes.html" class="empty-state__button btn btn--primary">Browse Classes</a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.enrolledClasses.map(createClassCard).join('');
  }
}

// Make selectDate available globally
window.selectCalendarDate = (dateKey) => {
  if (window.calendarInstance) {
    window.calendarInstance.selectDate(dateKey);
  }
};

// Initialize calendar when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.calendarInstance = new Calendar();
});

export default Calendar;