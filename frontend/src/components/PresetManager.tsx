import React, { useState } from 'react';
import { FilterPreset, FilterGroup } from '../types';

interface PresetManagerProps {
    presets: FilterPreset[];
    currentFilters: FilterGroup[];
    onLoadPreset: (preset: FilterPreset) => void;
    onSavePreset: (name: string, isDefault: boolean) => void;
    onDeletePreset: (id: string) => void;
    onSetDefault: (id: string) => void;
}

export const PresetManager: React.FC<PresetManagerProps> = ({
    presets,
    currentFilters,
    onLoadPreset,
    onSavePreset,
    onDeletePreset,
    onSetDefault
}) => {
    const [isCreating, setIsCreating] = useState(false);
    const [newPresetName, setNewPresetName] = useState('');
    const [makeDefault, setMakeDefault] = useState(false);

    const handleSave = () => {
        if (newPresetName.trim()) {
            onSavePreset(newPresetName.trim(), makeDefault);
            setNewPresetName('');
            setMakeDefault(false);
            setIsCreating(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Filter Presets</h3>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        disabled={currentFilters.length === 0}
                        className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        Save Current Filters
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                    <input
                        type="text"
                        value={newPresetName}
                        onChange={(e) => setNewPresetName(e.target.value)}
                        placeholder="Preset name (e.g., 'Sales Team Active')"
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                        autoFocus
                    />
                    <div className="flex items-center mb-3">
                        <input
                            type="checkbox"
                            id="makeDefault"
                            checked={makeDefault}
                            onChange={(e) => setMakeDefault(e.target.checked)}
                            className="mr-2"
                        />
                        <label htmlFor="makeDefault" className="text-sm text-gray-700">
                            Set as default preset (auto-loads on page load)
                        </label>
                    </div>
                    <div className="flex space-x-2">
                        <button
                            onClick={handleSave}
                            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => {
                                setIsCreating(false);
                                setNewPresetName('');
                                setMakeDefault(false);
                            }}
                            className="px-3 py-1 text-sm bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {presets.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                    No saved presets. Apply some filters and click "Save Current Filters".
                </p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {presets.map(preset => (
                        <div
                            key={preset.id}
                            className={`border rounded-lg p-3 ${preset.isDefault
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-300 bg-white'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-medium text-gray-800">{preset.name}</h4>
                                    {preset.isDefault && (
                                        <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">
                                            Default
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="text-xs text-gray-600 mb-3">
                                {preset.filters.reduce((total, group) => total + group.conditions.length, 0)} condition(s)
                            </div>

                            <div className="flex space-x-2">
                                <button
                                    onClick={() => onLoadPreset(preset)}
                                    className="flex-1 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Load
                                </button>
                                {!preset.isDefault && (
                                    <button
                                        onClick={() => onSetDefault(preset.id)}
                                        className="flex-1 px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                                    >
                                        Set Default
                                    </button>
                                )}
                                <button
                                    onClick={() => onDeletePreset(preset.id)}
                                    className="px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
