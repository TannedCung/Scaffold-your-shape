'use client';

import type { ReactElement } from 'react';
import { MenuItem, Tab, Tabs, TextField, type TextFieldProps } from '@mui/material';
import { SportsOutlined as AllIcon } from '@mui/icons-material';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  isActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';

// MUI needs a non-empty option value for "all types"; it never leaves these components.
const ALL = '__all__';

const toValue = (type: ActivityType | null) => type ?? ALL;
const fromValue = (value: string): ActivityType | null => (isActivityType(value) ? value : null);

interface TypeChoiceProps {
  /** null = all types. */
  value: ActivityType | null;
  onChange: (type: ActivityType | null) => void;
  /** Label of the "all types" option. */
  allLabel: string;
}

/** Activity type dropdown with an "all types" option (null). */
export function ActivityTypeSelect({
  value,
  onChange,
  allLabel,
  ...field
}: TypeChoiceProps & Omit<TextFieldProps, 'value' | 'onChange' | 'select' | 'children'>) {
  return (
    <TextField
      {...field}
      select
      value={toValue(value)}
      onChange={(e) => onChange(fromValue(e.target.value))}
    >
      <MenuItem value={ALL}>{allLabel}</MenuItem>
      {ACTIVITY_TYPE_LIST.map((t) => (
        <MenuItem key={t} value={t}>
          {ACTIVITY_TYPES[t].label}
        </MenuItem>
      ))}
    </TextField>
  );
}

/** Scrollable activity type tabs with an "all types" tab (null). */
export function ActivityTypeTabs({ value, onChange, allLabel }: TypeChoiceProps) {
  const tab = (key: string, label: string, icon: ReactElement) => (
    <Tab
      key={key}
      value={key}
      icon={icon}
      iconPosition="start"
      label={label}
      sx={{ minHeight: 56, textTransform: 'none', fontWeight: 600 }}
    />
  );
  return (
    <Tabs
      value={toValue(value)}
      onChange={(_, v: string) => onChange(fromValue(v))}
      variant="scrollable"
      scrollButtons="auto"
    >
      {tab(ALL, allLabel, <AllIcon fontSize="small" />)}
      {ACTIVITY_TYPE_LIST.map((t) =>
        tab(t, ACTIVITY_TYPES[t].label, <ActivityIcon type={t} fontSize="small" />),
      )}
    </Tabs>
  );
}
