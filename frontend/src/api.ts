import axios from 'axios';
import { EmployeeListResponse, FilterGroup, Column } from './types';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface FetchEmployeesParams {
  offset: number;
  limit: number;
  sort_by?: string | null;
  sort_order: 'asc' | 'desc';
  filters?: FilterGroup[];
  signal?: AbortSignal;
}

export const fetchEmployees = async (params: FetchEmployeesParams): Promise<EmployeeListResponse> => {
  const { signal, ...rest } = params;
  const response = await api.post<EmployeeListResponse>('/api/employees', rest, { signal });
  return response.data;
};

export const fetchColumns = async (): Promise<Column[]> => {
  const response = await api.get<{ columns: Column[] }>('/api/columns');
  return response.data.columns;
};