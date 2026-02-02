import React from 'react';
import { FilterGroup, FilterCondition, OperatorType, Column } from '../types';

interface FilterBuilderProps {
    filters: FilterGroup[];
    columns: Column[];
    onChange: (filters: FilterGroup[]) => void;
}

const operatorsByType: Record<string, { value: OperatorType; label: string }[]> = {
    text: [
        { value: 'equals', label: 'Equals' },
        { value: 'contains', label: 'Contains' }
    ],
    number: [
        { value: 'equals', label: 'Equals' },
        { value: 'greater_than', label: 'Greater Than' },
        { value: 'less_than', label: 'Less Than' },
        { value: 'greater_equal', label: 'Greater or Equal' },
        { value: 'less_equal', label: 'Less or Equal' }
    ],
    date: [
        { value: 'equals', label: 'Equals' },
        { value: 'greater_than', label: 'After' },
        { value: 'less_than', label: 'Before' }
    ]
};

export const FilterBuilder: React.FC<FilterBuilderProps> = ({ filters, columns, onChange }) => {
    const addGroup = () => {
        onChange([
            ...filters,
            {
                conditions: [{ field: columns[0].name, operator: 'equals', value: '' }],
                logic: 'AND'
            }
        ]);
    };

    const removeGroup = (groupIndex: number) => {
        onChange(filters.filter((_, i) => i !== groupIndex));
    };

    const updateGroupLogic = (groupIndex: number, logic: 'AND' | 'OR') => {
        const newFilters = [...filters];
        newFilters[groupIndex].logic = logic;
        onChange(newFilters);
    };

    const addCondition = (groupIndex: number) => {
        const newFilters = [...filters];
        newFilters[groupIndex].conditions.push({
            field: columns[0].name,
            operator: 'equals',
            value: ''
        });
        onChange(newFilters);
    };

    const removeCondition = (groupIndex: number, conditionIndex: number) => {
        const newFilters = [...filters];
        newFilters[groupIndex].conditions = newFilters[groupIndex].conditions.filter(
            (_, i) => i !== conditionIndex
        );
        if (newFilters[groupIndex].conditions.length === 0) {
            newFilters.splice(groupIndex, 1);
        }
        onChange(newFilters);
    };

    const updateCondition = (
        groupIndex: number,
        conditionIndex: number,
        field: keyof FilterCondition,
        value: any
    ) => {
        const newFilters = [...filters];
        newFilters[groupIndex].conditions[conditionIndex][field] = value;

        // If field changes, reset operator to appropriate default
        if (field === 'field') {
            const column = columns.find(c => c.name === value);
            if (column) {
                const operators = operatorsByType[column.type];
                newFilters[groupIndex].conditions[conditionIndex].operator = operators[0].value;
            }
        }

        onChange(newFilters);
    };

    const clearAllFilters = () => {
        onChange([]);
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
                <div className="space-x-2">
                    {filters.length > 0 && (
                        <button
                            onClick={clearAllFilters}
                            className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition"
                        >
                            Clear All
                        </button>
                    )}
                    <button
                        onClick={addGroup}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                        + Add Filter Group
                    </button>
                </div>
            </div>

            {filters.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                    No filters applied. Click "Add Filter Group" to start filtering.
                </p>
            ) : (
                <div className="space-y-4">
                    {filters.map((group, groupIndex) => (
                        <div key={groupIndex} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm font-medium text-gray-700">Group {groupIndex + 1}</span>
                                    {group.conditions.length > 1 && (
                                        <>
                                            <span className="text-gray-400">•</span>
                                            <select
                                                value={group.logic}
                                                onChange={(e) => updateGroupLogic(groupIndex, e.target.value as 'AND' | 'OR')}
                                                className="text-sm border border-gray-300 rounded px-2 py-1"
                                            >
                                                <option value="AND">AND</option>
                                                <option value="OR">OR</option>
                                            </select>
                                        </>
                                    )}
                                </div>
                                <button
                                    onClick={() => removeGroup(groupIndex)}
                                    className="text-red-600 hover:text-red-800 text-sm"
                                >
                                    Remove Group
                                </button>
                            </div>

                            <div className="space-y-2">
                                {group.conditions.map((condition, conditionIndex) => {
                                    const column = columns.find(c => c.name === condition.field);
                                    const operators = column ? operatorsByType[column.type] : [];

                                    return (
                                        <div key={conditionIndex} className="flex items-center space-x-2 bg-white p-2 rounded">
                                            {conditionIndex > 0 && (
                                                <span className="text-xs font-medium text-gray-500 w-12">
                                                    {group.logic}
                                                </span>
                                            )}

                                            <select
                                                value={condition.field}
                                                onChange={(e) => updateCondition(groupIndex, conditionIndex, 'field', e.target.value)}
                                                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                                            >
                                                {columns.map(col => (
                                                    <option key={col.name} value={col.name}>
                                                        {col.label}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={condition.operator}
                                                onChange={(e) => updateCondition(groupIndex, conditionIndex, 'operator', e.target.value)}
                                                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                                            >
                                                {operators.map(op => (
                                                    <option key={op.value} value={op.value}>
                                                        {op.label}
                                                    </option>
                                                ))}
                                            </select>

                                            <input
                                                type={column?.type === 'number' ? 'number' : column?.type === 'date' ? 'date' : 'text'}
                                                value={condition.value}
                                                onChange={(e) => {
                                                    const val = column?.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
                                                    updateCondition(groupIndex, conditionIndex, 'value', val);
                                                }}
                                                placeholder="Value"
                                                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                                            />

                                            <button
                                                onClick={() => removeCondition(groupIndex, conditionIndex)}
                                                className="text-red-600 hover:text-red-800 text-sm px-2"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => addCondition(groupIndex)}
                                className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                            >
                                + Add Condition
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
