// Filter and Sort Module Unit Tests
import { initFilters, applyFilters, renderClasses } from '../filter.js';

// Minimal DOM matching classes.html's filter/sort/pagination controls
document.body.innerHTML = `
  <select id="filterType">
    <option value="">All Types</option>
    <option value="ballet">Ballet</option>
    <option value="hip-hop">Hip Hop</option>
    <option value="contemporary">Contemporary</option>
    <option value="salsa">Salsa</option>
    <option value="jazz">Jazz</option>
  </select>
  <select id="filterLevel">
    <option value="">All Levels</option>
    <option value="beginner">Beginner</option>
    <option value="intermediate">Intermediate</option>
    <option value="advanced">Advanced</option>
  </select>
  <select id="filterInstructor"><option value="">All Instructors</option></select>
  <input id="searchClasses" type="text">
  <button id="applyFilters"></button>
  <button id="resetFilters"></button>
  <select id="sortBy">
    <option value="name">Name (A-Z)</option>
    <option value="date">Date</option>
    <option value="spots">Available Spots</option>
    <option value="level">Level</option>
  </select>
  <span id="resultsCount">0</span>
  <div id="classesGrid"></div>
  <div id="pagination"></div>
`;

// Text input's search listener reacts to "input"; the <select> filters react to "change"
const setValue = (id, value) => {
  const el = document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new Event('input'));
  el.dispatchEvent(new Event('change'));
};

describe('Filter Module', () => {
  beforeEach(async () => {
    localStorage.clear();
    await initFilters();
    // initFilters() alone doesn't clear filter state left over from a previous
    // test (currentFilters/currentSort are module-private); resetFilters() does.
    document.getElementById('resetFilters').click();
  });

  test('loads all classes into the grid on init', () => {
    const cards = document.querySelectorAll('#classesGrid .class-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(document.getElementById('resultsCount').textContent).toBe(String(cards.length));
  });

  test('sorts classes by name ascending by default', () => {
    const names = [...document.querySelectorAll('#classesGrid .card__title')].map((el) => el.textContent);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('filters classes by type', () => {
    setValue('filterType', 'ballet');
    applyFilters();

    const titles = [...document.querySelectorAll('#classesGrid .card__title')].map((el) => el.textContent);
    expect(titles.length).toBeGreaterThan(0);
    titles.forEach((title) => expect(title.toLowerCase()).toContain('ballet'));
  });

  test('filters classes by search term across name/description/instructor', () => {
    setValue('searchClasses', 'salsa');
    applyFilters();

    const titles = [...document.querySelectorAll('#classesGrid .card__title')].map((el) => el.textContent);
    expect(titles.length).toBeGreaterThan(0);
  });

  test('sorts by available spots descending when requested', () => {
    setValue('sortBy', 'spots');

    const spotsText = [...document.querySelectorAll('#classesGrid .class-card__spots-available')]
      .map((el) => parseInt(el.textContent, 10));
    const sorted = [...spotsText].sort((a, b) => b - a);
    expect(spotsText).toEqual(sorted);
  });

  test('shows an empty state when no class matches the filters', () => {
    setValue('searchClasses', 'this class does not exist');
    applyFilters();

    expect(document.querySelector('#classesGrid .empty-state')).not.toBeNull();
  });

  test('resetFilters restores the full unfiltered list', () => {
    const totalCount = document.querySelectorAll('#classesGrid .class-card').length;

    setValue('filterType', 'ballet');
    applyFilters();
    expect(document.querySelectorAll('#classesGrid .class-card').length).toBeLessThan(totalCount);

    document.getElementById('resetFilters').click();

    expect(document.querySelectorAll('#classesGrid .class-card').length).toBe(totalCount);
    expect(document.getElementById('filterType').value).toBe('');
  });

  describe('renderClasses', () => {
    test('does nothing when no container is provided', () => {
      expect(() => renderClasses([], null)).not.toThrow();
    });

    test('renders provided classes into the given container', () => {
      const container = document.createElement('div');
      renderClasses([{
        id: '99',
        name: 'Test Class',
        instructor: 'Test Instructor',
        enrolledStudents: 1,
        totalSpots: 10,
        schedule: 'Monday',
        duration: '60 minutes',
        level: 'beginner',
        description: 'A class used for testing.',
        image: 'test.jpg'
      }], container);

      expect(container.textContent).toContain('Test Class');
    });
  });
});
