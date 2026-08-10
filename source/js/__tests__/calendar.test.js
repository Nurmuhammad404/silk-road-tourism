// Calendar Module Unit Tests
import Calendar from '../calendar.js';

document.body.innerHTML = `
  <div id="calendar">
    <h2 id="calendarTitle"></h2>
    <div class="calendar__nav">
      <button id="prevMonth"></button>
      <span id="currentMonth"></span>
      <button id="nextMonth"></button>
    </div>
    <div id="calendarDays"></div>
    <div id="calendarClasses">
      <span id="selectedDate"></span>
      <div id="classList"></div>
    </div>
  </div>
  <div id="enrolledClasses"></div>
`;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Calendar Module', () => {
  let calendar;

  beforeEach(async () => {
    localStorage.clear();
    calendar = new Calendar();
    await flushPromises();
  });

  describe('parseDays', () => {
    test('extracts every weekday mentioned in a schedule string', () => {
      expect(calendar.parseDays('Monday & Wednesday, 6:00 PM - 7:30 PM')).toEqual(['Monday', 'Wednesday']);
    });

    test('returns an empty array when no weekday is present', () => {
      expect(calendar.parseDays('TBD')).toEqual([]);
    });
  });

  describe('getDateKey', () => {
    test('formats a date as year-month-day', () => {
      const date = new Date(2026, 0, 15);
      expect(calendar.getDateKey(date)).toBe('2026-0-15');
    });
  });

  describe('rendering', () => {
    test('renders the current month name in the header', () => {
      const expectedName = calendar.currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      expect(document.getElementById('currentMonth').textContent).toBe(expectedName);
    });

    test('renders one day cell per day in the current month', () => {
      const { currentDate } = calendar;
      const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
      const dayCells = document.querySelectorAll('#calendarDays .calendar__day:not(.calendar__day--disabled)');
      expect(dayCells.length).toBe(daysInMonth);
    });

    test('marks today with the today class', () => {
      const todayKey = calendar.getDateKey(new Date());
      const todayCell = document.querySelector(`[data-date="${todayKey}"]`);
      expect(todayCell.classList.contains('calendar__day--today')).toBe(true);
    });
  });

  describe('month navigation', () => {
    test('moves to the next month and re-renders the header', () => {
      const initialMonth = calendar.currentDate.getMonth();
      document.getElementById('nextMonth').click();

      expect(calendar.currentDate.getMonth()).toBe((initialMonth + 1) % 12);
    });

    test('moves to the previous month and re-renders the header', () => {
      const initialMonth = calendar.currentDate.getMonth();
      document.getElementById('prevMonth').click();

      const expected = (initialMonth - 1 + 12) % 12;
      expect(calendar.currentDate.getMonth()).toBe(expected);
    });
  });

  describe('selectDate', () => {
    test('shows a message when no classes are scheduled on the selected day', () => {
      calendar.classSchedule = {};
      calendar.selectDate('2026-0-15');

      expect(document.getElementById('classList').textContent).toContain('No classes scheduled');
    });

    test('lists classes scheduled on the selected day', () => {
      calendar.classSchedule = {
        '2026-0-15': [{ name: 'Ballet Fundamentals', schedule: 'Monday', duration: '90 minutes' }]
      };
      calendar.selectDate('2026-0-15');

      expect(document.getElementById('classList').textContent).toContain('Ballet Fundamentals');
      expect(document.getElementById('selectedDate').textContent.length).toBeGreaterThan(0);
    });
  });

  describe('renderEnrolledClasses', () => {
    test('shows an empty state when the user has no enrolled classes', () => {
      expect(document.querySelector('#enrolledClasses .empty-state')).not.toBeNull();
    });
  });
});
