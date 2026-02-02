import React, { useEffect, useRef } from 'react';
import { Employee, Column } from '../types';

interface EmployeeTableProps {
    employees: Employee[];
    columns: Column[];
    sortField: string | null;
    sortOrder: 'asc' | 'desc';
    onSort: (field: string) => void;
    onLoadMore: () => void;
    hasMore: boolean;
    isLoading: boolean;
    total: number;
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
    employees,
    columns,
    sortField,
    sortOrder,
    onSort,
    onLoadMore,
    hasMore,
    isLoading,
    total
}) => {
    const observerTarget = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isLoading) {
                    onLoadMore();
                }
            },
            { threshold: 0.1 }
        );

        const currentTarget = observerTarget.current;
        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [hasMore, isLoading, onLoadMore]);

    const formatValue = (value: any, column: Column): string => {
        if (value === null || value === undefined) return '-';

        if (column.type === 'number' && column.name === 'salary') {
            return `$${value.toLocaleString()}`;
        }

        if (column.type === 'date') {
            return new Date(value).toLocaleDateString();
        }

        return String(value);
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            active: 'bg-green-100 text-green-800',
            on_leave: 'bg-yellow-100 text-yellow-800',
            inactive: 'bg-gray-100 text-gray-800'
        };

        return (
            <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status as keyof typeof styles] || styles.inactive}`}>
                {status.replace('_', ' ')}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-800">Employees</h3>
                    <span className="text-sm text-gray-600">
                        Showing {employees.length} of {total} records
                    </span>
                </div>
            </div>

            <div className="overflow-x-auto" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                            {columns.map(column => (
                                <th
                                    key={column.name}
                                    onClick={() => onSort(column.name)}
                                    className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition"
                                >
                                    <div className="flex items-center space-x-1">
                                        <span>{column.label}</span>
                                        {sortField === column.name && (
                                            <span className="text-blue-600">
                                                {sortOrder === 'asc' ? '↑' : '↓'}
                                            </span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                                    {isLoading ? 'Loading...' : 'No employees found'}
                                </td>
                            </tr>
                        ) : (
                            employees.map((employee) => (
                                <tr key={employee.id} className="hover:bg-gray-50 transition">
                                    {columns.map(column => (
                                        <td key={column.name} className="px-4 py-3 text-sm text-gray-900">
                                            {column.name === 'status'
                                                ? getStatusBadge(employee[column.name as keyof Employee] as string)
                                                : formatValue(employee[column.name as keyof Employee], column)
                                            }
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* Infinite scroll trigger */}
                <div ref={observerTarget} className="h-10 flex items-center justify-center">
                    {isLoading && hasMore && (
                        <div className="flex items-center space-x-2 text-gray-500">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                            <span className="text-sm">Loading more...</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
