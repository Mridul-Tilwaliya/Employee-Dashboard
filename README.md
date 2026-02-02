# Employee Filter Dashboard

A full-stack web application for managing and filtering employee data with advanced filtering capabilities, infinite scrolling, column sorting, and preset management.

## Features

### ✨ Core Features
- **Infinite Scrolling Pagination**: Smooth, automatic loading of records as you scroll
- **Column Sorting**: Click any column header to sort ascending/descending
- **Advanced Multi-Condition Filtering**:
  - Add multiple filter groups
  - Support for various operators (equals, contains, >, <, >=, <=)
  - Combine conditions with AND/OR logic
  - Clear all filters with one click
- **Filter Presets**:
  - Save current filter configurations with custom names
  - Load saved presets instantly
  - Set a default preset that auto-applies on page load
  - Delete unwanted presets
- **Server-Side Processing**: All filtering, sorting, and pagination handled by the backend for optimal performance

### 🎨 Additional Features
- Clean, modern UI with Tailwind CSS
- Real-time filter updates
- Responsive design
- 1,000 realistic employee records with diverse data
- Status badges and formatted values (salary, dates)
- Loading indicators for better UX

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Axios** for API communication

### Backend
- **FastAPI** (Python)
- **SQLite** for data persistence
- **Pydantic** for data validation

## Project Structure

```
Employee-Dashboard/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── employees.db         # SQLite database (auto-generated)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterBuilder.tsx      # Filter UI component
│   │   │   ├── PresetManager.tsx      # Preset management UI
│   │   │   └── EmployeeTable.tsx      # Table with infinite scroll
│   │   ├── App.tsx                    # Main application component
│   │   ├── api.ts                     # API client functions
│   │   ├── types.ts                   # TypeScript type definitions
│   │   ├── presetStorage.ts           # LocalStorage utilities
│   │   ├── main.tsx                   # Entry point
│   │   └── index.css                  # Global styles
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites
- **Python 3.8+**
- **Node.js 16+** and npm
- Git (for cloning)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the FastAPI server:
```bash
python main.py
```

The backend will start on `http://localhost:8000`

**Note**: The database will be automatically created and seeded with 1,000 employee records on first run.

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

### Access the Application

Open your browser and navigate to: **http://localhost:5173**

## Usage Guide

### Filtering

1. **Add a Filter Group**: Click "Add Filter Group" button
2. **Configure Conditions**: 
   - Select a field (e.g., Department, Salary, Status)
   - Choose an operator (equals, contains, greater than, etc.)
   - Enter a value
3. **Add More Conditions**: Click "+ Add Condition" within a group
4. **Change Logic**: Toggle between AND/OR for multiple conditions
5. **Clear Filters**: Click "Clear All" to reset and show all data

### Sorting

- Click any column header to sort by that column
- Click again to toggle between ascending/descending
- Arrow indicators show current sort direction

### Filter Presets

1. **Save a Preset**:
   - Apply filters you want to save
   - Click "Save Current Filters"
   - Enter a name and optionally set as default
   - Click "Save"

2. **Load a Preset**: Click "Load" on any saved preset card

3. **Set Default**: Click "Set Default" to make a preset auto-load on page refresh

4. **Delete**: Click "Delete" to remove a preset

### Default Preset

The application includes a default preset called **"Active High Earners"** that filters for:
- Status = Active
- Salary > $70,000

This preset loads automatically when you first open the app.

## API Endpoints

### `POST /api/employees`
Fetch filtered, sorted, and paginated employee data.

**Request Body**:
```json
{
  "offset": 0,
  "limit": 50,
  "sort_by": "salary",
  "sort_order": "desc",
  "filters": [
    {
      "conditions": [
        {"field": "status", "operator": "equals", "value": "active"},
        {"field": "salary", "operator": "greater_than", "value": 70000}
      ],
      "logic": "AND"
    }
  ]
}
```

**Response**:
```json
{
  "data": [...],
  "total": 1000,
  "offset": 0,
  "limit": 50
}
```

### `GET /api/columns`
Get column metadata for building filters.

## Design Decisions

### Why These Technologies?

1. **FastAPI**: Fast, modern Python framework with automatic API documentation and type validation
2. **SQLite**: Lightweight, zero-configuration database perfect for local development
3. **React + TypeScript**: Type safety and component reusability for complex UI
4. **Vite**: Lightning-fast development experience with hot module replacement
5. **Tailwind CSS**: Rapid UI development with utility classes

### Architecture Highlights

- **Server-side processing**: All heavy lifting (filtering, sorting, pagination) happens on the backend for scalability
- **Infinite scroll**: Uses Intersection Observer API for smooth, performant loading
- **localStorage**: Persists filter presets across browser sessions without needing a database
- **Compound filters**: Supports complex filter logic with multiple groups and conditions
- **Type safety**: Full TypeScript coverage prevents runtime errors

### Data Model

The employee dataset includes:
- **ID**: Unique identifier
- **Name**: First and last name
- **Email**: Unique email address
- **Department**: Engineering, Sales, Marketing, HR, Finance, Operations, Support, Design
- **Position**: Role-specific titles
- **Salary**: Range from $45,000 to $250,000
- **Hire Date**: Dates spanning the last 9 years
- **Status**: Active (85%), On Leave (10%), Inactive (5%)
- **Location**: New York, San Francisco, Austin, Seattle, Boston, Chicago, Denver, Remote

## Testing the Features

### Test Infinite Scroll
1. Open the app
2. Scroll to the bottom of the table
3. Watch as more records load automatically

### Test Filtering
1. Add a filter: Department = "Engineering"
2. Add another: Salary > 80000
3. See results update immediately

### Test Sorting
1. Click "Salary" column header
2. Toggle between ascending/descending
3. Notice filtered results maintain sorting

### Test Presets
1. Apply filters: Status = "active" AND Location = "Remote"
2. Click "Save Current Filters"
3. Name it "Remote Active Employees"
4. Check "Set as default"
5. Refresh the page - your preset loads automatically!

### Test Clear Filters
1. Apply any combination of filters
2. Click "Clear All"
3. All 1,000 records appear (with any active sorting preserved)

## Troubleshooting

### Backend Issues

**Port 8000 already in use**:
```bash
# Kill the process using port 8000
lsof -ti:8000 | xargs kill -9  # Mac/Linux
# Or change the port in main.py: uvicorn.run(app, port=8001)
```

**Import errors**:
```bash
# Ensure you're in the virtual environment
pip install -r requirements.txt --upgrade
```

### Frontend Issues

**Port 5173 already in use**:
- Vite will automatically use the next available port

**CORS errors**:
- Ensure backend is running on port 8000
- Check `CORS` configuration in `backend/main.py`

**Dependencies not installing**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Future Enhancements

Potential improvements for production:
- [ ] PostgreSQL database for production
- [ ] User authentication and authorization
- [ ] Export filtered data (CSV, Excel)
- [ ] Advanced analytics dashboard
- [ ] Bulk edit operations
- [ ] Employee photo uploads
- [ ] Real-time collaboration features
- [ ] Mobile-optimized responsive design
- [ ] Dark mode toggle
- [ ] Advanced search with fuzzy matching

## Performance Considerations

- **Pagination**: Loads 50 records at a time to minimize initial load
- **Debouncing**: Could add debounced filter inputs for text fields
- **Indexing**: SQLite indexes on frequently filtered columns
- **Caching**: Consider Redis for production deployments
- **CDN**: Static assets could be served via CDN

## License

This project is created as a coding assignment demonstration.

## Contact

For questions or issues, please create an issue in the repository.

---

**Built with ❤️ using React, TypeScript, FastAPI, and SQLite**