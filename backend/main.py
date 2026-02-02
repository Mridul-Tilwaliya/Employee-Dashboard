from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Literal
from datetime import datetime, date
from typing import Union
import sqlite3
import json

app = FastAPI(title="Employee Filter API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database initialization
def init_db():
    conn = sqlite3.connect("employees.db")
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            department TEXT NOT NULL,
            position TEXT NOT NULL,
            salary REAL NOT NULL,
            hire_date TEXT NOT NULL,
            status TEXT NOT NULL,
            location TEXT NOT NULL
        )
    """)
    
    # Check if data already exists
    cursor.execute("SELECT COUNT(*) FROM employees")
    if cursor.fetchone()[0] == 0:
        seed_data(cursor)
    
    conn.commit()
    conn.close()

def seed_data(cursor):
    """Generate 1000 realistic employee records"""
    from random import choice, randint, uniform
    from datetime import timedelta
    
    first_names = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", 
                   "William", "Barbara", "David", "Elizabeth", "Richard", "Susan", "Joseph", "Jessica",
                   "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa",
                   "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
                   "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle"]
    
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
                  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
                  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Thompson", "White",
                  "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young"]
    
    departments = ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations", "Support", "Design"]
    
    positions = {
        "Engineering": ["Software Engineer", "Senior Engineer", "Tech Lead", "Engineering Manager"],
        "Sales": ["Sales Rep", "Account Executive", "Sales Manager", "VP Sales"],
        "Marketing": ["Marketing Specialist", "Content Writer", "Marketing Manager", "CMO"],
        "HR": ["HR Specialist", "Recruiter", "HR Manager", "VP HR"],
        "Finance": ["Accountant", "Financial Analyst", "Finance Manager", "CFO"],
        "Operations": ["Operations Specialist", "Project Manager", "Operations Manager", "COO"],
        "Support": ["Support Agent", "Support Lead", "Support Manager", "VP Support"],
        "Design": ["UI Designer", "UX Designer", "Design Lead", "Creative Director"]
    }
    
    locations = ["New York", "San Francisco", "Austin", "Seattle", "Boston", "Chicago", "Denver", "Remote"]
    statuses = ["active", "on_leave", "inactive"]
    
    base_date = datetime(2015, 1, 1)
    
    employees = []
    used_emails = set()
    
    for i in range(1000):
        first = choice(first_names)
        last = choice(last_names)
        
        # Ensure unique emails
        email_base = f"{first.lower()}.{last.lower()}"
        email = f"{email_base}@company.com"
        counter = 1
        while email in used_emails:
            email = f"{email_base}{counter}@company.com"
            counter += 1
        used_emails.add(email)
        
        dept = choice(departments)
        position = choice(positions[dept])
        
        # Salary ranges based on position
        if "Manager" in position or "Lead" in position:
            salary = round(uniform(80000, 150000), 2)
        elif "VP" in position or "Director" in position or position in ["CMO", "CFO", "COO"]:
            salary = round(uniform(150000, 250000), 2)
        else:
            salary = round(uniform(45000, 90000), 2)
        
        # Random hire date in the past 9 years
        days_ago = randint(0, 3285)  # ~9 years
        hire_date = (base_date + timedelta(days=days_ago)).strftime("%Y-%m-%d")
        
        # Status: 85% active, 10% on_leave, 5% inactive
        rand = randint(1, 100)
        if rand <= 85:
            status = "active"
        elif rand <= 95:
            status = "on_leave"
        else:
            status = "inactive"
        
        location = choice(locations)
        
        employees.append((first, last, email, dept, position, salary, hire_date, status, location))
    
    cursor.executemany("""
        INSERT INTO employees (first_name, last_name, email, department, position, salary, hire_date, status, location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, employees)

# Pydantic models
class FilterCondition(BaseModel):
    field: str
    operator: Literal["equals", "contains", "greater_than", "less_than", "greater_equal", "less_equal"]
    value: Union[str, float, int]

class FilterGroup(BaseModel):
    conditions: List[FilterCondition]
    logic: Literal["AND", "OR"] = "AND"

class EmployeeListRequest(BaseModel):
    offset: int = 0
    limit: int = 50
    sort_by: Optional[str] = None
    sort_order: Literal["asc", "desc"] = "asc"
    filters: Optional[List[FilterGroup]] = None

class Employee(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    department: str
    position: str
    salary: float
    hire_date: str
    status: str
    location: str

class EmployeeListResponse(BaseModel):
    data: List[Employee]
    total: int
    offset: int
    limit: int

ALLOWED_COLUMNS = {
    "id", "first_name", "last_name", "email", "department", 
    "position", "salary", "hire_date", "status", "location"
}

def build_filter_query(filters: Optional[List[FilterGroup]]) -> tuple[str, list]:
    """Build SQL WHERE clause from filter groups"""
    if not filters or len(filters) == 0:
        return "", []
    
    where_parts = []
    params = []
    
    for group in filters:
        if not group.conditions:
            continue
        
        group_parts = []
        for condition in group.conditions:
            field = condition.field
            operator = condition.operator
            value = condition.value
            
            # Security validation: Ensure field is an allowed column
            if field not in ALLOWED_COLUMNS:
                raise HTTPException(status_code=400, detail=f"Invalid field: {field}")
            
            if operator == "equals":
                group_parts.append(f"{field} = ?")
                params.append(value)
            elif operator == "contains":
                group_parts.append(f"{field} LIKE ?")
                params.append(f"%{value}%")
            elif operator == "greater_than":
                group_parts.append(f"{field} > ?")
                params.append(value)
            elif operator == "less_than":
                group_parts.append(f"{field} < ?")
                params.append(value)
            elif operator == "greater_equal":
                group_parts.append(f"{field} >= ?")
                params.append(value)
            elif operator == "less_equal":
                group_parts.append(f"{field} <= ?")
                params.append(value)
        
        if group_parts:
            group_logic = f" {group.logic} "
            where_parts.append(f"({group_logic.join(group_parts)})")
    
    if where_parts:
        # Multiple groups are combined with AND
        return " WHERE " + " AND ".join(where_parts), params
    
    return "", []

@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/")
async def root():
    return {"message": "Employee Filter API", "status": "running"}

@app.post("/api/employees", response_model=EmployeeListResponse)
async def get_employees(request: EmployeeListRequest):
    """Get filtered, sorted, and paginated employees"""
    conn = sqlite3.connect("employees.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Build filter query
    where_clause, params = build_filter_query(request.filters)
    
    # Build ORDER BY clause
    order_clause = ""
    if request.sort_by:
        if request.sort_by not in ALLOWED_COLUMNS:
             raise HTTPException(status_code=400, detail=f"Invalid sort field: {request.sort_by}")
        order_clause = f" ORDER BY {request.sort_by} {request.sort_order.upper()}"
    
    # Count total matching records
    count_query = f"SELECT COUNT(*) FROM employees{where_clause}"
    cursor.execute(count_query, params)
    total = cursor.fetchone()[0]
    
    # Get paginated data
    data_query = f"SELECT * FROM employees{where_clause}{order_clause} LIMIT ? OFFSET ?"
    cursor.execute(data_query, params + [request.limit, request.offset])
    
    rows = cursor.fetchall()
    employees = [dict(row) for row in rows]
    
    conn.close()
    
    return {
        "data": employees,
        "total": total,
        "offset": request.offset,
        "limit": request.limit
    }

@app.get("/api/columns")
async def get_columns():
    """Get column metadata for building filters"""
    return {
        "columns": [
            {"name": "id", "type": "number", "label": "ID"},
            {"name": "first_name", "type": "text", "label": "First Name"},
            {"name": "last_name", "type": "text", "label": "Last Name"},
            {"name": "email", "type": "text", "label": "Email"},
            {"name": "department", "type": "text", "label": "Department"},
            {"name": "position", "type": "text", "label": "Position"},
            {"name": "salary", "type": "number", "label": "Salary"},
            {"name": "hire_date", "type": "date", "label": "Hire Date"},
            {"name": "status", "type": "text", "label": "Status"},
            {"name": "location", "type": "text", "label": "Location"},
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)