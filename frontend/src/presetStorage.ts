import { FilterPreset } from './types';

const PRESETS_STORAGE_KEY = 'employee_filter_presets';

export const savePresets = (presets: FilterPreset[]): void => {
  localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
};

export const loadPresets = (): FilterPreset[] => {
  const stored = localStorage.getItem(PRESETS_STORAGE_KEY);
  if (!stored) {
    return getDefaultPresets();
  }
  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultPresets();
  }
};

export const getDefaultPresets = (): FilterPreset[] => {
  return [
    {
      id: 'default-active-high-earners',
      name: 'Active High Earners',
      isDefault: true,
      filters: [
        {
          conditions: [
            { field: 'status', operator: 'equals', value: 'active' },
            { field: 'salary', operator: 'greater_than', value: 70000 }
          ],
          logic: 'AND'
        }
      ]
    },
    {
      id: 'engineering-team',
      name: 'Engineering Team',
      isDefault: false,
      filters: [
        {
          conditions: [
            { field: 'department', operator: 'equals', value: 'Engineering' }
          ],
          logic: 'AND'
        }
      ]
    }
  ];
};

export const getDefaultPreset = (): FilterPreset | undefined => {
  const presets = loadPresets();
  return presets.find(p => p.isDefault);
};