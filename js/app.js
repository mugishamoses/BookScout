/**
 * Application Controller - Main orchestration and event handling
 * Manages global state and coordinates between modules
 */

// Global State
window.currentBooks = [];           // Current search/browse results
window.selectedForComparison = [];  // Books selected for comparison (max 3)
window.currentPage = 1;             // Current pagination page
window.totalPages = 1;              // Total pages available
window.readingListManager = null;   // Instance of ReadingListManager
window.lastSearchQuery = '';        // Last search query for pagination
window.lastSearchOptions = {};      // Last search options for pagination

/**
 * Initialize application on DOM ready
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize ReadingListManager
  window.readingListManager = new ReadingListManager();
  
  // Update statistics display
  updateStats(window.readingListManager.getStatistics());
  
  // Set up all event listeners
  setupEventListeners();
  
  console.log('BookScout initialized successfully');
});

/**
 * Set up all event listeners
 */
function setupEventListeners() {
  // Search event handlers (Task 8.2)
  setupSearchHandlers();
  
  // Genre browsing event handlers (Task 8.3)
  setupGenreHandlers();
  
  // Filter and sort event handlers (Task 8.4)
  setupFilterHandlers();
  
  // Reading list event handlers (Task 8.5)
  setupReadingListHandlers();
  
  // Comparison event handlers (Task 8.6)
  setupComparisonHandlers();
  
  // Export and pagination event handlers (Task 8.7)
  setupExportAndPaginationHandlers();
}

/**
 * Set up search event handlers (Task 8.2)
 */
function setupSearchHandlers() {
  const searchBtn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchInput');
  
  // Search button click handler
  searchBtn.addEventListener('click', async () => {
    await performSearch();
  });
  
  // Allow Enter key to trigger search
  searchInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
      await performSearch();
    }
  });
}

/**
 * Perform search with current parameters
 */
async function performSearch() {
  const query = document.getElementById('searchInput').value.trim();
  
  if (!query) {
    showErrorMessage('Please enter a search term');
    return;
  }
  
  // Get search parameters
  const searchType = document.getElementById('searchType').value;
  const sortBy = document.getElementById('sortBy').value;
  const limit = parseInt(document.getElementById('limitResults').value) || 20;
  
  // Store search parameters for pagination
  window.lastSearchQuery = query;
  window.lastSearchOptions = {
    searchType: searchType,
    limit: limit,
    offset: 0,
    sort: sortBy === 'relevance' ? '' : sortBy
  };
  
  // Show loading state
  showLoading(true);
  
  try {
    // Call searchBooks API
    const results = await searchBooks(query, window.lastSearchOptions);
    
    if (results) {
      // Store results
      window.currentBooks = results.docs || [];
      
      // Calculate pagination
      window.currentPage = 1;
      window.totalPages = Math.ceil(results.numFound / limit);
      
      // Render books
      renderBooks(window.currentBooks);
      
      // Update statistics
      const bookFilter = new BookFilter(window.currentBooks);
      const stats = bookFilter.getStats();
      updateStats({
        ...window.readingListManager.getStatistics(),
        searchTotal: results.numFound,
        filtered: window.currentBooks.length,
        avgPages: stats.avgPages,
        avgYear: stats.avgYear,
        mostCommonSubject: stats.mostCommonSubject
      });
      
      // Populate subject filter dropdown with unique subjects
      populateSubjectFilter(window.currentBooks);
      
      // Render pagination
      renderPagination(window.currentPage, window.totalPages);
      
      // Scroll to results
      document.getElementById('resultsContainer').scrollIntoView({ behavior: 'smooth' });
    }
  } catch (error) {
    console.error('Search error:', error);
  } finally {
    showLoading(false);
  }
}

/**
 * Populate subject filter dropdown with unique subjects from results
 * @param {Array} books - Array of book objects
 */
function populateSubjectFilter(books) {
  const subjectFilter = document.getElementById('subjectFilter');
  const bookFilter = new BookFilter(books);
  const uniqueSubjects = bookFilter.getUniqueSubjects();
  
  // Clear existing options
  subjectFilter.innerHTML = '';
  
  // Add top 50 subjects (to avoid overwhelming the dropdown)
  const displaySubjects = uniqueSubjects.slice(0, 50);
  displaySubjects.forEach(subject => {
    const option = document.createElement('option');
    option.value = subject;
    option.textContent = subject;
    subjectFilter.appendChild(option);
  });
}

/**
 * Set up genre browsing event handlers (Task 8.3)
 */
function setupGenreHandlers() {
  const genreButtons = document.querySelectorAll('.genre-btn');
  
  genreButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const genre = e.target.getAttribute('data-genre');
      await browseGenre(genre);
    });
  });
}

/**
 * Browse books by genre
 * @param {string} genre - Genre/subject name
 */
async function browseGenre(genre) {
  if (!genre) return;
  
  // Get limit from settings
  const limit = parseInt(document.getElementById('limitResults').value) || 20;
  
  // Show loading state
  showLoading(true);
  
  try {
    // Call browseBySubject API
    const results = await browseBySubject(genre, limit);
    
    if (results) {
      // Store results
      window.currentBooks = results.docs || [];
      
      // Reset pagination
      window.currentPage = 1;
      window.totalPages = Math.ceil(results.numFound / limit);
      
      // Clear search input and reset to default search type
      document.getElementById('searchInput').value = '';
      
      // Render books
      renderBooks(window.currentBooks);
      
      // Update page heading with genre name
      const genreName = genre.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const resultsSection = document.querySelector('.results-section .section-title');
      resultsSection.textContent = `Results - ${genreName}`;
      
      // Update statistics
      const bookFilter = new BookFilter(window.currentBooks);
      const stats = bookFilter.getStats();
      updateStats({
        ...window.readingListManager.getStatistics(),
        searchTotal: results.numFound,
        filtered: window.currentBooks.length,
        avgPages: stats.avgPages,
        avgYear: stats.avgYear,
        mostCommonSubject: stats.mostCommonSubject
      });
      
      // Populate subject filter dropdown
      populateSubjectFilter(window.currentBooks);
      
      // Render pagination
      renderPagination(window.currentPage, window.totalPages);
      
      // Scroll to results
      document.getElementById('resultsContainer').scrollIntoView({ behavior: 'smooth' });
    }
  } catch (error) {
    console.error('Genre browse error:', error);
  } finally {
    showLoading(false);
  }
}

/**
 * Set up filter and sort event handlers (Task 8.4)
 */
function setupFilterHandlers() {
  const applyFiltersBtn = document.getElementById('applyFilters');
  const resetFiltersBtn = document.getElementById('resetFilters');
  
  // Apply filters button
  applyFiltersBtn.addEventListener('click', () => {
    applyFiltersAndSort();
  });
  
  // Reset filters button
  resetFiltersBtn.addEventListener('click', () => {
    resetFilters();
  });
}

/**
 * Apply filters and sort to current results
 */
function applyFiltersAndSort() {
  if (window.currentBooks.length === 0) {
    showErrorMessage('No results to filter. Please search or browse first.');
    return;
  }
  
  // Get filter values
  const yearFrom = parseInt(document.getElementById('yearFrom').value) || null;
  const yearTo = parseInt(document.getElementById('yearTo').value) || null;
  const pageCount = document.getElementById('pageCountFilter').value;
  const subjectFilter = document.getElementById('subjectFilter');
  const selectedSubjects = Array.from(subjectFilter.selectedOptions).map(opt => opt.value);
  const language = document.getElementById('languageFilter').value;
  
  // Get sort value
  const sortBy = document.getElementById('sortBy').value;
  
  // Create BookFilter instance
  const bookFilter = new BookFilter(window.currentBooks);
  
  // Apply filters
  const filters = {
    yearFrom: yearFrom,
    yearTo: yearTo,
    pageCount: pageCount,
    subjects: selectedSubjects,
    language: language
  };
  
  let filteredBooks = bookFilter.applyFilters(filters);
  
  // Apply sort
  let sortOption = '';
  switch (sortBy) {
    case 'new':
      sortOption = 'year-new';
      break;
    case 'old':
      sortOption = 'year-old';
      break;
    case 'rating':
      // Rating sort not available, default to relevance
      sortOption = '';
      break;
    default:
      sortOption = '';
  }
  
  if (sortOption) {
    filteredBooks = bookFilter.sort(sortOption);
  }
  
  // Render filtered results
  renderBooks(filteredBooks);
  
  // Update statistics with filtered count
  const stats = bookFilter.getStats();
  updateStats({
    ...window.readingListManager.getStatistics(),
    searchTotal: window.currentBooks.length,
    filtered: filteredBooks.length,
    avgPages: stats.avgPages,
    avgYear: stats.avgYear,
    mostCommonSubject: stats.mostCommonSubject
  });
  
  // Scroll to results
  document.getElementById('resultsContainer').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Reset all filters and show original results
 */
function resetFilters() {
  // Clear all filter inputs
  document.getElementById('yearFrom').value = '';
  document.getElementById('yearTo').value = '';
  document.getElementById('pageCountFilter').value = '';
  document.getElementById('subjectFilter').selectedIndex = -1;
  document.getElementById('languageFilter').value = '';
  
  // Render original results
  if (window.currentBooks.length > 0) {
    renderBooks(window.currentBooks);
    
    // Update statistics
    const bookFilter = new BookFilter(window.currentBooks);
    const stats = bookFilter.getStats();
    updateStats({
      ...window.readingListManager.getStatistics(),
      searchTotal: window.currentBooks.length,
      filtered: window.currentBooks.length,
      avgPages: stats.avgPages,
      avgYear: stats.avgYear,
      mostCommonSubject: stats.mostCommonSubject
    });
  }
}

/**
 * Set up reading list event handlers (Task 8.5)
 */
function setupReadingListHandlers() {
  // Event delegation for select-list dropdowns in results container
  const resultsContainer = document.getElementById('resultsContainer');
  
  resultsContainer.addEventListener('change', (e) => {
    if (e.target.classList.contains('select-list')) {
      handleAddToList(e.target);
    }
  });
  
  // Event handler for detail modal add to list
  const detailAddToList = document.getElementById('detailAddToList');
  detailAddToList.addEventListener('change', (e) => {
    handleAddToListFromModal(e.target);
  });
}

/**
 * Handle adding book to reading list from results grid
 * @param {HTMLSelectElement} selectElement - The select dropdown element
 */
function handleAddToList(selectElement) {
  const listName = selectElement.value;
  
  if (!listName) return;
  
  // Get book data from card
  const bookCard = selectElement.closest('.book-card');
  const bookKey = bookCard.getAttribute('data-book-key');
  
  // Find book in current results
  const book = window.currentBooks.find(b => b.key === bookKey);
  
  if (!book) {
    showErrorMessage('Book not found');
    selectElement.value = '';
    return;
  }
  
  // Add to list
  const success = window.readingListManager.addToList(listName, book);
  
  if (success) {
    // Show success message
    const listDisplayName = getListDisplayName(listName);
    showSuccessMessage(`Added "${book.title}" to ${listDisplayName}`);
    
    // Update statistics
    updateStats(window.readingListManager.getStatistics());
    
    // Update button state to reflect current list membership
    updateBookCardListState(bookCard, listName);
  } else {
    showErrorMessage('Failed to add book to list');
  }
  
  // Reset dropdown
  selectElement.value = '';
}

/**
 * Handle adding book to reading list from detail modal
 * @param {HTMLSelectElement} selectElement - The select dropdown element
 */
function handleAddToListFromModal(selectElement) {
  const listName = selectElement.value;
  
  if (!listName) return;
  
  // Get book data from modal
  const modal = document.getElementById('bookDetailModal');
  const bookKey = modal.getAttribute('data-book-key');
  const bookDataStr = modal.getAttribute('data-book-data');
  
  if (!bookDataStr) {
    showErrorMessage('Book data not found');
    selectElement.value = '';
    return;
  }
  
  const book = JSON.parse(bookDataStr);
  
  // Add to list
  const success = window.readingListManager.addToList(listName, book);
  
  if (success) {
    // Show success message
    const listDisplayName = getListDisplayName(listName);
    showSuccessMessage(`Added "${book.title}" to ${listDisplayName}`);
    
    // Update statistics
    updateStats(window.readingListManager.getStatistics());
  } else {
    showErrorMessage('Failed to add book to list');
  }
  
  // Reset dropdown
  selectElement.value = '';
}

/**
 * Update book card to reflect current list membership
 * @param {HTMLElement} bookCard - The book card element
 * @param {string} listName - The list the book was added to
 */
function updateBookCardListState(bookCard, listName) {
  // Add a visual indicator (optional enhancement)
  const selectElement = bookCard.querySelector('.select-list');
  
  // Update the default option text to show current list
  const listDisplayName = getListDisplayName(listName);
  const defaultOption = selectElement.querySelector('option[value=""]');
  defaultOption.textContent = `In: ${listDisplayName}`;
}

/**
 * Get display name for list
 * @param {string} listName - Internal list name
 * @returns {string} Display name
 */
function getListDisplayName(listName) {
  const displayNames = {
    'wantToRead': 'Want to Read',
    'currentlyReading': 'Currently Reading',
    'finished': 'Finished'
  };
  return displayNames[listName] || listName;
}

/**
 * Show success message to user
 * @param {string} message - Success message to display
 */
function showSuccessMessage(message) {
  // Reuse error message element with success styling
  const messageEl = document.getElementById('errorMessage');
  
  // Set message text
  messageEl.textContent = message;
  messageEl.style.backgroundColor = '#d4edda';
  messageEl.style.color = '#155724';
  messageEl.style.borderColor = '#c3e6cb';
  
  // Show message with fade-in
  messageEl.style.display = 'block';
  messageEl.classList.add('fade-in');
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    messageEl.style.display = 'none';
    messageEl.classList.remove('fade-in');
    // Reset to error styling
    messageEl.style.backgroundColor = '';
    messageEl.style.color = '';
    messageEl.style.borderColor = '';
  }, 3000);
}

/**
 * Set up comparison event handlers (Task 8.6)
 */
function setupComparisonHandlers() {
  // Event delegation for compare checkboxes in results container
  const resultsContainer = document.getElementById('resultsContainer');
  
  resultsContainer.addEventListener('change', (e) => {
    if (e.target.classList.contains('compare-input')) {
      handleCompareCheckbox(e.target);
    }
  });
  
  // Compare button click handler
  const compareBtn = document.getElementById('compareBtn');
  compareBtn.addEventListener('click', () => {
    if (window.selectedForComparison.length >= 2) {
      renderComparison(window.selectedForComparison);
    }
  });
}

/**
 * Handle compare checkbox change
 * @param {HTMLInputElement} checkbox - The checkbox element
 */
function handleCompareCheckbox(checkbox) {
  const bookCard = checkbox.closest('.book-card');
  const bookKey = bookCard.getAttribute('data-book-key');
  
  // Find book in current results
  const book = window.currentBooks.find(b => b.key === bookKey);
  
  if (!book) {
    checkbox.checked = false;
    return;
  }
  
  if (checkbox.checked) {
    // Add to comparison
    if (window.selectedForComparison.length >= 3) {
      // Enforce 3-book limit
      checkbox.checked = false;
      showErrorMessage('You can only compare up to 3 books at a time');
      return;
    }
    
    window.selectedForComparison.push(book);
  } else {
    // Remove from comparison
    const index = window.selectedForComparison.findIndex(b => b.key === bookKey);
    if (index !== -1) {
      window.selectedForComparison.splice(index, 1);
    }
  }
  
  // Update compare button state and counter
  updateCompareButton();
  
  // Update checkbox states (disable if limit reached)
  updateCompareCheckboxStates();
}

/**
 * Update compare button state and counter
 */
function updateCompareButton() {
  const compareBtn = document.getElementById('compareBtn');
  const compareCount = document.getElementById('compareCount');
  const count = window.selectedForComparison.length;
  
  // Update counter display
  compareCount.textContent = `(${count}/3)`;
  
  // Enable button if 2 or more books selected
  compareBtn.disabled = count < 2;
}

/**
 * Update compare checkbox states (disable if limit reached)
 */
function updateCompareCheckboxStates() {
  const checkboxes = document.querySelectorAll('.compare-input');
  const limitReached = window.selectedForComparison.length >= 3;
  
  checkboxes.forEach(checkbox => {
    if (!checkbox.checked && limitReached) {
      checkbox.disabled = true;
      checkbox.parentElement.style.opacity = '0.5';
    } else {
      checkbox.disabled = false;
      checkbox.parentElement.style.opacity = '1';
    }
  });
}

/**
 * Set up export and pagination event handlers (Task 8.7)
 */
function setupExportAndPaginationHandlers() {
  // Export button handlers
  const exportJSONBtn = document.getElementById('exportJSON');
  const exportCSVBtn = document.getElementById('exportCSV');
  
  exportJSONBtn.addEventListener('click', () => {
    window.readingListManager.exportAsJSON();
    showSuccessMessage('Reading lists exported as JSON');
  });
  
  exportCSVBtn.addEventListener('click', () => {
    window.readingListManager.exportAsCSV();
    showSuccessMessage('Reading lists exported as CSV');
  });
  
  // Pagination handlers (event delegation)
  const paginationContainer = document.getElementById('paginationContainer');
  
  paginationContainer.addEventListener('click', async (e) => {
    if (e.target.classList.contains('pagination-btn')) {
      const page = parseInt(e.target.getAttribute('data-page'));
      await handlePagination(page);
    }
  });
}

/**
 * Handle pagination navigation
 * @param {number} page - Page number to navigate to
 */
async function handlePagination(page) {
  if (!window.lastSearchQuery || !window.lastSearchOptions) {
    return;
  }
  
  // Calculate new offset
  const limit = window.lastSearchOptions.limit || 20;
  const offset = (page - 1) * limit;
  
  // Update search options with new offset
  const options = {
    ...window.lastSearchOptions,
    offset: offset
  };
  
  // Show loading state
  showLoading(true);
  
  try {
    // Call searchBooks with new offset
    const results = await searchBooks(window.lastSearchQuery, options);
    
    if (results) {
      // Store results
      window.currentBooks = results.docs || [];
      
      // Update current page
      window.currentPage = page;
      
      // Render books
      renderBooks(window.currentBooks);
      
      // Update statistics
      const bookFilter = new BookFilter(window.currentBooks);
      const stats = bookFilter.getStats();
      updateStats({
        ...window.readingListManager.getStatistics(),
        searchTotal: results.numFound,
        filtered: window.currentBooks.length,
        avgPages: stats.avgPages,
        avgYear: stats.avgYear,
        mostCommonSubject: stats.mostCommonSubject
      });
      
      // Re-render pagination
      renderPagination(window.currentPage, window.totalPages);
      
      // Scroll to top of results container
      document.getElementById('resultsContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } catch (error) {
    console.error('Pagination error:', error);
  } finally {
    showLoading(false);
  }
}
