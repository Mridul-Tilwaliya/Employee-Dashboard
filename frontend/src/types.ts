export interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  hire_date: string;
  status: string;
  location: string;
}

export type OperatorType = 
  | "equals" 
  | "contains" 
  | "greater_than" 
  | "less_than" 
  | "greater_equal" 
  | "less_equal";

export interface FilterCondition {
  field: string;
  operator: OperatorType;
  value: string | number;
}

export interface FilterGroup {
  conditions: FilterCondition[];
  logic: "AND" | "OR";
}

export interface SortConfig {
  field: string | null;
  order: "asc" | "desc";
}

export interface FilterPreset {
  id: string;
  name: string;
  filters: FilterGroup[];
  isDefault?: boolean;
}

export interface Column {
  name: string;
  type: "text" | "number" | "date";
  label: string;
}

export interface EmployeeListResponse {
  data: Employee[];
  total: number;
  offset: number;
  limit: number;
}