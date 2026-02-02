import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FilterBuilder } from './components/FilterBuilder';
import { PresetManager } from './components/PresetManager';
import { EmployeeTable } from './components/EmployeeTable';
import { fetchEmployees, fetchColumns } from './api';
import { savePresets, loadPresets, getDefaultPreset } from './presetStorage';
import { Employee, FilterGroup, FilterPreset, Column } from './types';

function App() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [columns, setColumns] = useState<Column[]>([]);
    const [filters, setFilters] = useState<FilterGroup[]>([]);
    const [presets, setPresets] = useState<FilterPreset[]>([]);
    const [sortField, setSortField] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [offset, setOffset] = useState(0);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [hasLoadedDefault, setHasLoadedDefault] = useState(false);

    const LIMIT = 50;

    // Load columns on mount
    useEffect(() => {
        const loadColumns = async () => {
            try {
                const cols = await fetchColumns();
                setColumns(cols);
            } catch (error) {
                console.error('Failed to load columns:', error);
            }
        };
        loadColumns();
    }, []);

    // Load presets and apply default on mount
    useEffect(() => {
        const savedPresets = loadPresets();
        setPresets(savedPresets);

        if (!hasLoadedDefault) {
            const defaultPreset = getDefaultPreset();
            if (defaultPreset) {
                setFilters(defaultPreset.filters);
            }
            setHasLoadedDefault(true);
        }
    }, [hasLoadedDefault]);

    // Fetch employees whenever filters, sort, or offset changes
    const loadEmployees = useCallback(async (reset: boolean = false, signal?: AbortSignal) => {
        setIsLoading(true);
        try {
            const newOffset = reset ? 0 : offset;
            const response = await fetchEmployees({
                offset: newOffset,
                limit: LIMIT,
                sort_by: sortField,
                sort_order: sortOrder,
                filters: filters.length > 0 ? filters : undefined,
                signal
            });

            if (reset) {
                setEmployees(response.data);
                setOffset(LIMIT);
            } else {
                setEmployees(prev => [...prev, ...response.data]);
                setOffset(prev => prev + LIMIT);
            }

            setTotal(response.total);
        } catch (error) {
            if (axios.isCancel(error)) {
                // Request cancelled
            } else {
                console.error('Failed to load employees:', error);
            }
        } finally {
            // Only turn off loading if not cancelled (imperfect but better) 
            // or check if component is mounted.
            // Actually, if cancelled, we don't want to affect state if possible, 
            // but here we just want to stop the loading spinner if it wasn't replaced by another request.
            // A better way is handled in the useEffect.
            if (!signal?.aborted) {
                setIsLoading(false);
            }
        }
    }, [filters, sortField, sortOrder, offset]);

    // Reset and reload when filters or sort changes
    useEffect(() => {
        const controller = new AbortController();

        if (columns.length > 0) {
            setOffset(0);
            loadEmployees(true, controller.signal);
        }

        return () => {
            controller.abort();
        };
    }, [filters, sortField, sortOrder, columns.length, loadEmployees]);

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const handleLoadMore = () => {
        if (!isLoading && employees.length < total) {
            loadEmployees(false);
        }
    };

    const handleSavePreset = (name: string, isDefault: boolean) => {
        const newPreset: FilterPreset = {
            id: `preset-${Date.now()}`,
            name,
            filters: [...filters],
            isDefault
        };

        let updatedPresets = [...presets, newPreset];

        // If this is set as default, remove default flag from others
        if (isDefault) {
            updatedPresets = updatedPresets.map(p => ({
                ...p,
                isDefault: p.id === newPreset.id
            }));
        }

        setPresets(updatedPresets);
        savePresets(updatedPresets);
    };

    const handleLoadPreset = (preset: FilterPreset) => {
        setFilters([...preset.filters]);
    };

    const handleDeletePreset = (id: string) => {
        const updatedPresets = presets.filter(p => p.id !== id);
        setPresets(updatedPresets);
        savePresets(updatedPresets);
    };

    const handleSetDefault = (id: string) => {
        const updatedPresets = presets.map(p => ({
            ...p,
            isDefault: p.id === id
        }));
        setPresets(updatedPresets);
        savePresets(updatedPresets);
    };

    const hasMore = employees.length < total;

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Employee Filter Dashboard
                    </h1>
                    <p className="text-gray-600">
                        Advanced filtering with infinite scroll, sorting, and preset management
                    </p>
                </header>

                <PresetManager
                    presets={presets}
                    currentFilters={filters}
                    onLoadPreset={handleLoadPreset}
                    onSavePreset={handleSavePreset}
                    onDeletePreset={handleDeletePreset}
                    onSetDefault={handleSetDefault}
                />

                <FilterBuilder
                    filters={filters}
                    columns={columns}
                    onChange={setFilters}
                />

                <EmployeeTable
                    employees={employees}
                    columns={columns}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    onLoadMore={handleLoadMore}
                    hasMore={hasMore}
                    isLoading={isLoading}
                    total={total}
                />
            </div>
        </div>
    );
}

export default App;
