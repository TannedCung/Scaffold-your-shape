'use client';

import { FormControlLabel, MenuItem, Stack, Switch, TextField } from '@mui/material';
import { unitLabel } from '@/lib/units';
import { ACTIVITY_TYPES, type ActivityType } from '@/features/activities/vocabulary';
import { ActivityTypeSelect } from '@/features/activities/components/ActivityTypeSelect';
import { POINTS_UNIT } from '@/features/points/scoring';
import {
  CHALLENGE_STATUS_LABELS,
  CHALLENGE_TYPES,
  ChallengeStateSchema,
  DIFFICULTY_LEVELS,
  unitsForChallenge,
  type ChallengeState,
  type ChallengeType,
  type DifficultyLevel,
} from '@/features/challenges/model';
import type { ChallengeFormValues } from '@/features/challenges/components/challengeForm';
import { CoverImageField } from '@/features/challenges/components/CoverImageField';

const unitName = (u: string) => (u === POINTS_UNIT ? 'points' : unitLabel(u));

const STATE_LABELS: Record<ChallengeState, string> = {
  active: 'Published',
  draft: CHALLENGE_STATUS_LABELS.draft.label,
  cancelled: CHALLENGE_STATUS_LABELS.cancelled.label,
};

/** Inputs shared by the create and edit dialogs. `editing` swaps auto-join for the lifecycle. */
export function ChallengeFormFields({
  values,
  onChange,
  editing = false,
}: {
  values: ChallengeFormValues;
  onChange: (values: ChallengeFormValues) => void;
  editing?: boolean;
}) {
  const set = <K extends keyof ChallengeFormValues>(key: K, value: ChallengeFormValues[K]) =>
    onChange({ ...values, [key]: value });
  const units = unitsForChallenge(values.activityType);

  const changeType = (activityType: ActivityType | null) => {
    const next = unitsForChallenge(activityType);
    onChange({
      ...values,
      activityType,
      unit: next.includes(values.unit)
        ? values.unit
        : activityType
          ? ACTIVITY_TYPES[activityType].primaryUnit
          : POINTS_UNIT,
    });
  };

  return (
    <Stack spacing={2.5} sx={{ mt: 1 }}>
      <TextField
        label="Title"
        value={values.title}
        onChange={(e) => set('title', e.target.value)}
        required
        fullWidth
      />
      <TextField
        label="Description"
        value={values.description}
        onChange={(e) => set('description', e.target.value)}
        required
        fullWidth
        multiline
        minRows={3}
      />
      <CoverImageField
        preview={values.imagePreview}
        onChange={(image, imagePreview) => onChange({ ...values, image, imagePreview })}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <ActivityTypeSelect
          label="Activity type"
          value={values.activityType}
          onChange={changeType}
          allLabel="Any activity"
          fullWidth
        />
        <TextField
          label="Target"
          type="number"
          value={values.targetValue}
          onChange={(e) => set('targetValue', e.target.value)}
          required
          fullWidth
          slotProps={{ htmlInput: { min: 1, step: 1 } }}
        />
        <TextField
          select
          label="Unit"
          value={values.unit}
          onChange={(e) => set('unit', e.target.value)}
          fullWidth
        >
          {units.map((u) => (
            <MenuItem key={u} value={u}>
              {unitName(u)}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          label="Start"
          type="datetime-local"
          value={values.startDate}
          onChange={(e) => set('startDate', e.target.value)}
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          label="End"
          type="datetime-local"
          value={values.endDate}
          onChange={(e) => set('endDate', e.target.value)}
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          select
          label="Challenge type"
          value={values.challengeType}
          onChange={(e) => set('challengeType', e.target.value as ChallengeType)}
          fullWidth
        >
          {Object.entries(CHALLENGE_TYPES).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Difficulty"
          value={values.difficultyLevel}
          onChange={(e) => set('difficultyLevel', e.target.value as DifficultyLevel)}
          fullWidth
        >
          {Object.entries(DIFFICULTY_LEVELS).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <TextField
        label="Max participants (optional)"
        type="number"
        value={values.maxParticipants}
        onChange={(e) => set('maxParticipants', e.target.value)}
        fullWidth
        slotProps={{ htmlInput: { min: 1, step: 1 } }}
      />
      <TextField
        label="Rules & guidelines"
        value={values.rules}
        onChange={(e) => set('rules', e.target.value)}
        fullWidth
        multiline
        minRows={2}
      />
      <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControlLabel
          control={
            <Switch checked={values.isPublic} onChange={(e) => set('isPublic', e.target.checked)} />
          }
          label="Public"
        />
        {editing ? (
          <TextField
            select
            size="small"
            label="State"
            value={values.state}
            onChange={(e) => set('state', e.target.value as ChallengeState)}
            sx={{ minWidth: 160 }}
          >
            {ChallengeStateSchema.options.map((state) => (
              <MenuItem key={state} value={state}>
                {STATE_LABELS[state]}
              </MenuItem>
            ))}
          </TextField>
        ) : (
          <>
            <FormControlLabel
              control={
                <Switch
                  checked={values.autoJoin}
                  onChange={(e) => set('autoJoin', e.target.checked)}
                />
              }
              label="Join it myself"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={values.state === 'draft'}
                  onChange={(e) => set('state', e.target.checked ? 'draft' : 'active')}
                />
              }
              label="Save as draft"
            />
          </>
        )}
      </Stack>
    </Stack>
  );
}
