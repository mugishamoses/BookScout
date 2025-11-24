# BookScout - Personal Reading Library Manager

A comprehensive web application for discovering, organizing, and tracking your personal reading journey using the Open Library API.

## 📹 Video Presentation

**Watch the demo video here:** [BookScout Presentation on YouTube](https://www.youtube.com/watch?v=xrIa7j_QXT8)

The video demonstrates all key features including search functionality, reading list management, book comparison, filtering, and data export capabilities.

---

## 🎯 Overview

BookScout is a feature-rich personal reading library manager that enables users to:
- Search and discover books from Open Library's extensive database
- Build and manage personalized reading lists
- Compare multiple books side-by-side
- Apply advanced filters and sorting options
- Export reading data for backup and analysis
- Track reading statistics and progress

## ✨ Key Features

### 📚 Book Discovery
- **Multi-field Search**: Search by title, author, ISBN, or across all fields
- **Genre Browsing**: Explore curated collections across popular genres
- **Advanced Filtering**: Filter results by language, publication year, and availability
- **Smart Sorting**: Sort by relevance, publication date, or reading status

### 📖 Reading List Management
- **Add Books**: Save books to your personal reading list with a single click
- **Status Tracking**: Mark books as Want to Read, Currently Reading, or Completed
- **Notes & Ratings**: Add personal notes and ratings (1-5 stars) for each book
- **Priority System**: Mark books as priority reads for better organization
- **Persistent Storage**: All data stored locally using browser LocalStorage

### 🔍 Book Comparison
- **Side-by-Side View**: Compare up to 3 books simultaneously
- **Comprehensive Details**: View title, author, publication year, pages, language, and ratings
- **Smart Selection**: Visual indicators for selected books during comparison
- **Clear Comparison**: Reset and start new comparisons easily

### 📊 Statistics & Insights
- Total books in library
- Reading progress tracking (Want to Read, Reading, Completed)
- Average ratings across your collection
- Priority books counter

### 💾 Data Export
- **JSON Format**: Export complete library data with all metadata
- **Backup & Restore**: Download reading list for backup purposes
- **Portable**: Import data across different devices or browsers

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **API**: Open Library API (openlibrary.org)
- **Storage**: Browser LocalStorage API
- **Architecture**: Modular JavaScript with separation of concerns

## 📁 Project Structure

```
BookScout/
├── index.html              # Main application interface
├── css/
│   └── styles.css         # Application styling
├── js/
│   ├── app.js            # Main controller and event handlers
│   ├── api.js            # Open Library API integration
│   ├── storage.js        # LocalStorage management
│   ├── ui.js             # UI rendering and updates
│   └── filters.js        # Filtering and sorting logic
└── README.md             # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection for API access
- No installation or build process required

### Running the Application

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mugishamoses/BookScout.git
   cd BookScout
   ```

2. **Open in browser:**
   - Simply open `index.html` in your web browser
   - Or use a local development server:
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Node.js (http-server)
     npx http-server
     ```

3. **Start exploring:**
   - Search for books using the search bar
   - Browse genres using the quick links
   - Add books to your reading list
   - Apply filters and sorting options

## 💡 Usage Guide

### Searching for Books
1. Enter your search term in the search bar
2. Select search type (All, Title, Author, or ISBN)
3. Click "Search" or press Enter
4. Browse paginated results (10 books per page)

### Managing Your Reading List
1. Click "Add to Reading List" on any book card
2. Set reading status in the "My Reading List" section
3. Add ratings and personal notes
4. Mark important books as priority reads
5. Remove books you're no longer interested in

### Comparing Books
1. Select up to 3 books using the comparison checkbox
2. Click "Compare Selected Books" button
3. View side-by-side comparison in the modal
4. Clear selection to start a new comparison

### Filtering & Sorting
- **Language Filter**: Show books in specific languages
- **Year Range**: Filter by publication period
- **Status Filter**: View books by reading status
- **Sort Options**: Organize by relevance, date, or status

### Exporting Data
1. Navigate to the "Export Data" section
2. Click "Export to JSON" button
3. Save the downloaded file for backup
4. Import by pasting JSON into the text area (if import feature is implemented)

## 🔧 Technical Implementation

### API Integration
- Rate-limited requests (200ms minimum delay)
- Comprehensive error handling with user-friendly messages
- Retry logic for failed requests
- Efficient data parsing and normalization

### Data Persistence
- LocalStorage for client-side data persistence
- Automatic save on all user actions
- Data validation and error recovery
- Support for large reading lists

### Performance Optimizations
- Pagination for large result sets
- Efficient DOM updates
- Debounced search inputs
- Lazy loading for book covers

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface
- Accessible UI components

## 🎓 Learning Objectives Demonstrated

This project demonstrates proficiency in:
- ✅ Consuming and integrating RESTful APIs
- ✅ Asynchronous JavaScript (Promises, async/await)
- ✅ DOM manipulation and event handling
- ✅ Client-side data persistence (LocalStorage)
- ✅ Modular JavaScript architecture
- ✅ Error handling and user feedback
- ✅ Responsive web design
- ✅ User experience optimization
- ✅ Code organization and best practices

## 🐛 Known Limitations

- Data stored locally (not synchronized across devices)
- Dependent on Open Library API availability
- Cover images may not be available for all books
- Maximum 3 books for comparison feature

## 🔮 Future Enhancements

- User authentication and cloud synchronization
- Social features (sharing lists, recommendations)
- Advanced search with multiple criteria
- Reading goals and challenge tracking
- Book recommendations based on reading history
- Integration with additional book APIs

## 📄 License

This project was created as an educational assignment and is available for learning purposes.

## 👤 Author

**Mugisha Moses**
- GitHub: [@mugishamoses](https://github.com/mugishamoses)
- Repository: [BookScout](https://github.com/mugishamoses/BookScout)

## 🙏 Acknowledgments

- [Open Library API](https://openlibrary.org/developers/api) for providing free access to book data
- African Leadership University for the project requirements and guidance

---

**Note**: This project was developed as part of an academic assignment to demonstrate web development skills, API integration, and front-end engineering capabilities.
