// API Module - Handles all Open Library API communication
// Implements rate limiting and error handling

// API Constants
const API_BASE = 'https://openlibrary.org';
const USER_AGENT = 'BookScout/1.0 (contact@bookscout.example.com)';

// Rate limiting
let lastRequestTime = 0;

/**
 * Ensures minimum 200ms delay between API requests
 */
async function rateLimit() {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  const minDelay = 200;
  
  if (timeSinceLastRequest < minDelay) {
    const waitTime = minDelay - timeSinceLastRequest;
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  lastRequestTime = Date.now();
}

/**
 * Translates technical errors to user-friendly messages
 * @param {Error|Response} error - Error object or response with error status
 */
function handleError(error) {
  console.error('API Error:', error);
  
  let message = 'An unexpected error occurred. Please try again.';
  
  if (error.message === 'Failed to fetch') {
    message = 'Unable to connect to the server. Please check your internet connection.';
  } else if (error.status === 404) {
    message = 'Resource not found. Please try a different search.';
  } else if (error.status === 429) {
    message = 'Too many requests. Please wait a moment and try again.';
  } else if (error.status === 500) {
    message = 'Server error. The API is temporarily unavailable.';
  }
  
  showErrorMessage(message);
}

/**
 * Displays error message to user (will be implemented in ui.js)
 * This is a placeholder that will be replaced by the actual UI function
 * @param {string} message - Error message to display
 */
function showErrorMessage(message) {
  // This function will be implemented in ui.js
  // For now, we'll check if it exists before calling
  if (typeof window.showErrorMessage === 'function') {
    window.showErrorMessage(message);
  } else {
    console.warn('showErrorMessage not yet implemented:', message);
  }
}

/**
 * Search for books using Open Library Search API
 * @param {string} query - Search term
 * @param {Object} options - Search options
 * @param {string} options.searchType - Type of search: 'all', 'title', 'author', 'isbn'
 * @param {number} options.limit - Number of results (default 20)
 * @param {number} options.offset - Pagination offset (default 0)
 * @param {string} options.sort - Sort order: '', 'new', 'old', 'rating'
 * @param {string} options.fields - Comma-separated field names
 * @returns {Promise<{numFound: number, docs: Array}|null>} Search results or null on error
 */
async function searchBooks(query, options = {}) {
  const {
    searchType = 'all',
    limit = 20,
    offset = 0,
    sort = '',
    fields = 'key,title,author_name,author_key,first_publish_year,isbn,cover_i,edition_count,number_of_pages_median,subject,publisher,language'
  } = options;
  
  try {
    await rateLimit();
    
    // Build URL based on search type
    let url = `${API_BASE}/search.json?`;
    
    if (searchType === 'title') {
      url += `title=${encodeURIComponent(query)}`;
    } else if (searchType === 'author') {
      url += `author=${encodeURIComponent(query)}`;
    } else if (searchType === 'isbn') {
      url += `isbn=${encodeURIComponent(query)}`;
    } else {
      // Default 'all' search
      url += `q=${encodeURIComponent(query)}`;
    }
    
    // Add additional parameters
    url += `&limit=${limit}`;
    url += `&offset=${offset}`;
    
    if (sort) {
      url += `&sort=${sort}`;
    }
    
    if (fields) {
      url += `&fields=${fields}`;
    }
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT
      }
    });
    
    if (!response.ok) {
      handleError({ status: response.status });
      return null;
    }
    
    const data = await response.json();
    return {
      numFound: data.numFound || 0,
      docs: data.docs || []
    };
    
  } catch (error) {
    handleError(error);
    return null;
  }
}

/**
 * Get book details by ISBN
 * @param {string} isbn - ISBN number
 * @returns {Promise<Object|null>} Book data or null
 */
async function getBookByISBN(isbn) {
  try {
    await rateLimit();
    
    const url = `${API_BASE}/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT
      }
    });
    
    if (!response.ok) {
      handleError({ status: response.status });
      return null;
    }
    
    const data = await response.json();
    const bookKey = `ISBN:${isbn}`;
    
    // Check if ISBN was found
    if (!data[bookKey]) {
      handleError({ status: 404 });
      return null;
    }
    
    return data[bookKey];
    
  } catch (error) {
    handleError(error);
    return null;
  }
}

/**
 * Browse books by subject/genre
 * @param {string} subject - Subject name (e.g., 'science_fiction')
 * @param {number} limit - Number of results (default 20)
 * @param {string} publishedIn - Year range filter (optional, e.g., '2010-2024')
 * @returns {Promise<{numFound: number, docs: Array}>} Browse results
 */
async function browseBySubject(subject, limit = 20, publishedIn = null) {
  try {
    await rateLimit();
    
    let url = `${API_BASE}/subjects/${subject}.json?limit=${limit}&details=true`;
    
    if (publishedIn) {
      url += `&published_in=${publishedIn}`;
    }
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT
      }
    });
    
    if (!response.ok) {
      handleError({ status: response.status });
      return { numFound: 0, docs: [] };
    }
    
    const data = await response.json();
    
    // Transform works to match search API format (docs)
    const docs = (data.works || []).map(work => ({
      key: work.key,
      title: work.title,
      author_name: work.authors ? work.authors.map(a => a.name) : [],
      author_key: work.authors ? work.authors.map(a => a.key) : [],
      first_publish_year: work.first_publish_year,
      cover_i: work.cover_id,
      edition_count: work.edition_count,
      subject: work.subject || [],
      availability: work.availability
    }));
    
    return {
      numFound: data.work_count || docs.length,
      docs: docs
    };
    
  } catch (error) {
    handleError(error);
    return { numFound: 0, docs: [] };
  }
}

/**
 * Get detailed information about a book/work
 * @param {string} workId - Work ID (e.g., '/works/OL27448W')
 * @returns {Promise<Object|null>} Work details or null
 */
async function getBookDetails(workId) {
  try {
    await rateLimit();
    
    // workId already includes /works/ prefix
    const url = `${API_BASE}${workId}.json`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT
      }
    });
    
    if (!response.ok) {
      handleError({ status: response.status });
      return null;
    }
    
    const data = await response.json();
    
    // Handle description as both string and object with "value" property
    let description = '';
    if (typeof data.description === 'string') {
      description = data.description;
    } else if (data.description && typeof data.description === 'object' && data.description.value) {
      description = data.description.value;
    }
    
    return {
      description: description,
      subjects: data.subjects || [],
      covers: data.covers || [],
      links: data.links || [],
      title: data.title || '',
      authors: data.authors || []
    };
    
  } catch (error) {
    handleError(error);
    return null;
  }
}

/**
 * Build cover image URL
 * @param {number|string} coverId - Cover ID (number) or ISBN (string)
 * @param {string} size - Image size: 'S' (small), 'M' (medium), or 'L' (large)
 * @returns {string} Cover image URL
 */
function getCoverUrl(coverId, size = 'M') {
  if (!coverId) {
    return 'assets/images/placeholder.png';
  }
  
  const baseUrl = 'https://covers.openlibrary.org';
  
  // If coverId is a number, use /b/id/ endpoint
  if (typeof coverId === 'number') {
    return `${baseUrl}/b/id/${coverId}-${size}.jpg`;
  }
  
  // If coverId is a string, assume it's an ISBN and use /b/isbn/ endpoint
  return `${baseUrl}/b/isbn/${coverId}-${size}.jpg`;
}
