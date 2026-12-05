'use client';

import { Box, MenuItem, Stack, Tab, Tabs, TextField } from '@mui/material';
import { useState } from 'react';
import { UNITS, type Unit } from '@/lib/units';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  unitsForActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import type { Activity, ActivityInput } from '@/features/activities/model';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';

/** Form state for creating or editing an activity (strings as typed). */
export interface ActivityFormValues {
  type: ActivityType;
  name: string;
  value: string;
  unit: string;
  date: string;
  location: string;
  notes: string;
}

/** ISO timestamp → value for a `datetime-local` input, in the browser's time zone. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export function emptyFormValues(): ActivityFormValues {
  return {
    type: 'run',
    name: '',
    value: '',
    unit: ACTIVITY_TYPES.run.primaryUnit,
    date: toLocalInput(new Date().toISOString()),
    location: '',
    notes: '',
  };
}

export function formValuesFrom(a: Activity): ActivityFormValues {
  return {
    type: a.type,
    name: a.name,
    value: String(a.value),
    unit: a.unit,
    date: toLocalInput(a.date),
    location: a.location ?? '',
    notes: a.notes ?? '',
  };
}

/** Converts valid form values to an API input; null while the form is incomplete. */
export function toActivityInput(v: ActivityFormValues): ActivityInput | null {
  const value = Number(v.value);
  if (!v.date || !Number.isFinite(value) || value <= 0) return null;
  return {
    type: v.type,
    name: v.name.trim() || undefined,
    value,
    unit: v.unit,
    date: new Date(v.date).toISOString(),
    location: v.location.trim() || null,
    notes: v.notes.trim() || null,
  };
}

const unitOption = (u: Unit) => `${u[0].toUpperCase()}${u.slice(1)} (${UNITS[u].short})`;

/** Basic info / details tabs shared by the create and edit dialogs. */
export function ActivityFormFields({
  values,
  onChange,
}: {
  values: ActivityFormValues;
  onChange: (values: ActivityFormValues) => void;
}) {
  const [tab, setTab] = useState(0);
  const set = <K extends keyof ActivityFormValues>(key: K, value: ActivityFormValues[K]) =>
    onChange({ ...values, [key]: value });
  const units = unitsForActivityType(values.type);

  return (
    <>
      <Tabs value={tab} onChange={(_, t: number) => setTab(t)} centered sx={{ mb: 2 }}>
        <Tab label="Basic Info" />
        <Tab label="Details" />
      </Tabs>
      {tab === 0 ? (
        <Stack spacing={2}>
          <TextField
            select
            label="Activity Type"
            value={values.type}
            onChange={(e) => {
              const type = e.target.value as ActivityType;
              onChange({ ...values, type, unit: ACTIVITY_TYPES[type].primaryUnit });
            }}
          >
            {ACTIVITY_TYPE_LIST.map((type) => (
              <MenuItem key={type} value={type}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ActivityIcon type={type} sx={{ color: 'text.secondary' }} />
                  {ACTIVITY_TYPES[type].label}
                </Box>
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Name (optional)"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder={ACTIVITY_TYPES[values.type].label}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Value"
              type="number"
              value={values.value}
              onChange={(e) => set('value', e.target.value)}
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: 'any' } }}
            />
            <TextField
              select
              label="Unit"
              value={units.includes(values.unit as Unit) ? values.unit : ''}
              onChange={(e) => set('unit', e.target.value)}
              required
              fullWidth
            >
              {units.map((u) => (
                <MenuItem key={u} value={u}>
                  {unitOption(u)}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <TextField
            label="Date & Time"
            type="datetime-local"
            value={values.date}
            onChange={(e) => set('date', e.target.value)}
            required
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
      ) : (
        <Stack spacing={2}>
          <TextField
            label="Notes"
            value={values.notes}
            onChange={(e) => set('notes', e.target.value)}
            multiline
            rows={3}
          />
          <TextField
            label="Location"
            value={values.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="e.g., Local Gym, Home, Park"
          />
        </Stack>
      )}
    </>
  );
}
