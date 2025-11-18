/**
 * UI Module - Handles all dynamic UI rendering and updates
 * Renders book cards, modals, statistics, pagination, and loading/error states
 */

/**
 * Render books in the results grid
 * @param {Array} books - Array of book objects to render
 */
function renderBooks(books) {
  const container = document.getElementById('resultsContainer');
  
  // Clear existing content
  container.innerHTML = '';
  
  // Handle empty state
  if (!books || books.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No results found. Try different search terms or filters.</p></div>';
    return;
  }
  
  // Create book cards
  books.forEach(book => {
    const card = createBookCard(book);
    container.appendChild(card);
  });
}

/**
 * Create a book card element
 * @param {Object} book - Book object
 * @returns {HTMLElement} Book card element
 */
function createBookCard(book) {
  const card = document.createElement('div');
  card.className = 'book-card';
  card.setAttribute('data-book-key', book.key || '');
  
  // Get cover URL
  const coverUrl = getCoverUrl(book.cover_i, 'M');
  
  // Get author names
  const authors = book.author_name && book.author_name.length > 0
    ? book.author_name.join(', ')
    : 'Unknown Author';
  
  // Get year and pages
  const year = book.first_publish_year || 'N/A';
  const pages = book.number_of_pages_median || 'N/A';
  
  // Build card HTML
  card.innerHTML = `
    <img 
      src="${coverUrl}" 
      alt="${book.title || 'Book cover'}" 
      class="book-cover"
      onerror="this.src='assets/images/placeholder.png'"
    >
    <div class="book-info">
      <h3 class="book-title">${book.title || 'Untitled'}</h3>
      <p class="book-author">${authors}</p>
      <p class="book-meta">${year} • ${pages} pages</p>
    </div>
    <div class="book-actions">
      <button class="btn-detail btn btn-secondary">View Details</button>
      <select class="select-list form-select">
        <option value="">Add to List...</option>
        <option value="wantToRead">Want to Read</option>
        <option value="currentlyReading">Currently Reading</option>
        <option value="finished">Finished</option>
      </select>
      <label class="compare-checkbox">
        <input type="checkbox" class="compare-input">
        Compare
      </label>
    </div>
  `;
  
  // Add event listener for View Details button
  const detailBtn = card.querySelector('.btn-detail');
  detailBtn.addEventListener('click', () => {
    showBookDetail(book);
  });
  
  return card;
}

/**
 * Show book detail modal with full information
 * @param {Object} book - Book object
 */
async function showBookDetail(book) {
  const modal = document.getElementById('bookDetailModal');
  
  // Populate basic information
  const coverUrl = getCoverUrl(book.cover_i, 'L');
  document.getElementById('detailCover').src = coverUrl;
  document.getElementById('detailCover').alt = book.title || 'Book cover';
  document.getElementById('detailTitle').textContent = book.title || 'Untitled';
  
  const authors = book.author_name && book.author_name.length > 0
    ? book.author_name.join(', ')
    : 'Unknown Author';
  document.getElementById('detailAuthor').textContent = authors;
  
  document.getElementById('detailYear').textContent = book.first_publish_year || 'N/A';
  document.getElementById('detailPages').textContent = book.number_of_pages_median || 'N/A';
  document.getElementById('detailEditions').textContent = book.edition_count || 'N/A';
  
  // Set initial description
  document.getElementById('detailDescription').textContent = 'Loading description...';
  
  // Render subjects from search results
  renderSubjects(book.subject || []);
  
  // Show modal
  modal.style.display = 'block';
  
  // Fetch full book details for description
  if (book.key) {
    const details = await getBookDetails(book.key);
    
    if (details && details.description) {
      // Handle description as string or object with value property
      let description = '';
      if (typeof details.description === 'string') {
        description = details.description;
      } else if (details.description && typeof details.description === 'object' && details.description.value) {
        description = details.description.value;
      }
      
      document.getElementById('detailDescription').textContent = description || 'No description available.';
      
      // Update subjects if more detailed ones are available
      if (details.subjects && details.subjects.length > 0) {
        renderSubjects(details.subjects);
      }
    } else {
      document.getElementById('detailDescription').textContent = 'No description available.';
    }
  } else {
    document.getElementById('detailDescription').textContent = 'No description available.';
  }
  
  // Store book data for add to list functionality
  modal.setAttribute('data-book-key', book.key || '');
  modal.setAttribute('data-book-data', JSON.stringify(book));
}

/**
 * Render subjects as tags in the detail modal
 * @param {Array<string>} subjects - Array of subject strings
 */
function renderSubjects(subjects) {
  const container = document.getElementById('detailSubjects');
  container.innerHTML = '';
  
  if (!subjects || subjects.length === 0) {
    container.innerHTML = '<p class="no-subjects">No subjects available</p>';
    return;
  }
  
  // Limit to first 15 subjects to avoid overwhelming the UI
  const displaySubjects = subjects.slice(0, 15);
  
  displaySubjects.forEach(subject => {
    const tag = document.createElement('span');
    tag.className = 'subject-tag';
    tag.textContent = subject;
    container.appendChild(tag);
  });
  
  if (subjects.length > 15) {
    const more = document.createElement('span');
    more.className = 'subject-tag subject-more';
    more.textContent = `+${subjects.length - 15} more`;
    container.appendChild(more);
  }
}

/**
 * Close modal
 * @param {string} modalId - ID of the modal to close
 */
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
  }
}

// Set up modal close handlers
document.addEventListener('DOMContentLoaded', () => {
  // Close button handlers
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });
  
  // Close on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });
  
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
      });
    }
  });
});

/**
 * Render book comparison table
 * @param {Array} books - Array of book objects to compare (up to 3)
 */
function renderComparison(books) {
  if (!books || books.length === 0) {
    return;
  }
  
  // Limit to 3 books
  const booksToCompare = books.slice(0, 3);
  
  // Populate comparison table
  booksToCompare.forEach((book, index) => {
    // Cover
    const coverCell = document.getElementById(`compare-cover-${index}`);
    const coverUrl = getCoverUrl(book.cover_i, 'S');
    coverCell.innerHTML = `<img src="${coverUrl}" alt="${book.title}" class="comparison-cover" onerror="this.src='assets/images/placeholder.png'">`;
    
    // Title
    const titleCell = document.getElementById(`compare-title-${index}`);
    titleCell.textContent = book.title || 'Untitled';
    
    // Author
    const authorCell = document.getElementById(`compare-author-${index}`);
    const authors = book.author_name && book.author_name.length > 0
      ? book.author_name.join(', ')
      : 'Unknown Author';
    authorCell.textContent = authors;
    
    // Year
    const yearCell = document.getElementById(`compare-year-${index}`);
    yearCell.textContent = book.first_publish_year || 'N/A';
    
    // Pages
    const pagesCell = document.getElementById(`compare-pages-${index}`);
    pagesCell.textContent = book.number_of_pages_median || 'N/A';
    
    // Editions
    const editionsCell = document.getElementById(`compare-editions-${index}`);
    editionsCell.textContent = book.edition_count || 'N/A';
    
    // Subjects
    const subjectsCell = document.getElementById(`compare-subjects-${index}`);
    if (book.subject && book.subject.length > 0) {
      // Show first 5 subjects
      const displaySubjects = book.subject.slice(0, 5);
      subjectsCell.textContent = displaySubjects.join(', ');
      if (book.subject.length > 5) {
        subjectsCell.textContent += ` (+${book.subject.length - 5} more)`;
      }
    } else {
      subjectsCell.textContent = 'N/A';
    }
    
    // Publisher
    const publisherCell = document.getElementById(`compare-publisher-${index}`);
    if (book.publisher && book.publisher.length > 0) {
      publisherCell.textContent = book.publisher[0];
    } else {
      publisherCell.textContent = 'N/A';
    }
    
    // ISBN
    const isbnCell = document.getElementById(`compare-isbn-${index}`);
    if (book.isbn && book.isbn.length > 0) {
      isbnCell.textContent = book.isbn[0];
    } else {
      isbnCell.textContent = 'N/A';
    }
  });
  
  // Clear remaining columns if less than 3 books
  for (let i = booksToCompare.length; i < 3; i++) {
    document.getElementById(`compare-cover-${i}`).innerHTML = '';
    document.getElementById(`compare-title-${i}`).textContent = '';
    document.getElementById(`compare-author-${i}`).textContent = '';
    document.getElementById(`compare-year-${i}`).textContent = '';
    document.getElementById(`compare-pages-${i}`).textContent = '';
    document.getElementById(`compare-editions-${i}`).textContent = '';
    document.getElementById(`compare-subjects-${i}`).textContent = '';
    document.getElementById(`compare-publisher-${i}`).textContent = '';
    document.getElementById(`compare-isbn-${i}`).textContent = '';
  }
  
  // Hide columns for books that don't exist
  const table = document.getElementById('comparisonTable');
  const headers = table.querySelectorAll('thead th');
  const rows = table.querySelectorAll('tbody tr');
  
  for (let i = 0; i < 3; i++) {
    const columnIndex = i + 1; // +1 because first column is property names
    if (i >= booksToCompare.length) {
      headers[columnIndex].style.display = 'none';
      rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells[columnIndex]) {
          cells[columnIndex].style.display = 'none';
        }
      });
    } else {
      headers[columnIndex].style.display = '';
      rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells[columnIndex]) {
          cells[columnIndex].style.display = '';
        }
      });
    }
  }
  
  // Show modal
  const modal = document.getElementById('comparisonModal');
  modal.style.display = 'block';
}

/**
 * Update statistics display
 * @param {Object} stats - Statistics object
 * @param {number} stats.wantToRead - Count of books in Want to Read list
 * @param {number} stats.currentlyReading - Count of books in Currently Reading list
 * @param {number} stats.finished - Count of books in Finished list
 * @param {number} stats.total - Total count of books in all lists
 * @param {number} stats.searchTotal - Total search results (optional)
 * @param {number} stats.filtered - Filtered results count (optional)
 * @param {number} stats.avgPages - Average page count (optional)
 * @param {number} stats.avgYear - Average publication year (optional)
 * @param {string} stats.mostCommonSubject - Most common subject (optional)
 */
function updateStats(stats) {
  // Update reading list statistics
  if (stats.wantToRead !== undefined) {
    document.getElementById('statWantToRead').textContent = stats.wantToRead;
  }
  
  if (stats.currentlyReading !== undefined) {
    document.getElementById('statCurrentlyReading').textContent = stats.currentlyReading;
  }
  
  if (stats.finished !== undefined) {
    document.getElementById('statFinished').textContent = stats.finished;
  }
  
  if (stats.total !== undefined) {
    document.getElementById('statTotalBooks').textContent = stats.total;
  }
  
  // Update search result statistics
  if (stats.searchTotal !== undefined) {
    document.getElementById('statSearchTotal').textContent = stats.searchTotal;
  }
  
  if (stats.filtered !== undefined) {
    document.getElementById('statFiltered').textContent = stats.filtered;
  }
  
  if (stats.avgPages !== undefined && stats.avgPages > 0) {
    document.getElementById('statAvgPages').textContent = stats.avgPages;
  } else if (stats.avgPages === 0) {
    document.getElementById('statAvgPages').textContent = '-';
  }
  
  if (stats.avgYear !== undefined && stats.avgYear > 0) {
    document.getElementById('statAvgYear').textContent = stats.avgYear;
  } else if (stats.avgYear === 0) {
    document.getElementById('statAvgYear').textContent = '-';
  }
  
  if (stats.mostCommonSubject !== undefined && stats.mostCommonSubject) {
    document.getElementById('statCommonSubject').textContent = stats.mostCommonSubject;
  } else if (stats.mostCommonSubject === '') {
    document.getElementById('statCommonSubject').textContent = '-';
  }
}

/**
 * Render pagination controls
 * @param {number} currentPage - Current page number (1-indexed)
 * @param {number} totalPages - Total number of pages
 */
function renderPagination(currentPage, totalPages) {
  const container = document.getElementById('paginationContainer');
  container.innerHTML = '';
  
  // Don't show pagination if only 1 page or no pages
  if (totalPages <= 1) {
    return;
  }
  
  // Create pagination wrapper
  const paginationDiv = document.createElement('div');
  paginationDiv.className = 'pagination-controls';
  
  // Previous button
  const prevBtn = document.createElement('button');
  prevBtn.className = 'btn btn-secondary pagination-btn';
  prevBtn.textContent = 'Previous';
  prevBtn.disabled = currentPage === 1;
  prevBtn.setAttribute('data-page', currentPage - 1);
  paginationDiv.appendChild(prevBtn);
  
  // Page info
  const pageInfo = document.createElement('span');
  pageInfo.className = 'pagination-info';
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  paginationDiv.appendChild(pageInfo);
  
  // Next button
  const nextBtn = document.createElement('button');
  nextBtn.className = 'btn btn-secondary pagination-btn';
  nextBtn.textContent = 'Next';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.setAttribute('data-page', currentPage + 1);
  paginationDiv.appendChild(nextBtn);
  
  container.appendChild(paginationDiv);
}

/**
 * Show or hide loading spinner
 * @param {boolean} isLoading - True to show spinner, false to hide
 */
function showLoading(isLoading) {
  const spinner = document.getElementById('loadingSpinner');
  const resultsContainer = document.getElementById('resultsContainer');
  
  if (isLoading) {
    spinner.style.display = 'flex';
    resultsContainer.style.opacity = '0.5';
  } else {
    spinner.style.display = 'none';
    resultsContainer.style.opacity = '1';
  }
}

/**
 * Display error message to user
 * Auto-hides after 5 seconds
 * @param {string} message - Error message to display
 */
function showErrorMessage(message) {
  const errorEl = document.getElementById('errorMessage');
  
  // Set message text
  errorEl.textContent = message;
  
  // Show error message with fade-in
  errorEl.style.display = 'block';
  errorEl.classList.add('fade-in');
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    errorEl.style.display = 'none';
    errorEl.classList.remove('fade-in');
  }, 5000);
}

// Make showErrorMessage available globally for api.js
window.showErrorMessage = showErrorMessage;
