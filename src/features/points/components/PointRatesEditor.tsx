'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import { unitLabel } from '@/lib/units';
import { ACTIVITY_TYPES, isActivityType } from '@/features/activities/vocabulary';
import { parseUnit } from '@/lib/units';
import { DEFAULT_POINT_RATES, withDefaultRates, type PointRate } from '@/features/points/model';

// Only rates that differ from the built-in default are stored, so defaults stay live.
const DEFAULTS = new Map(DEFAULT_POINT_RATES.map((r) => [`${r.activityType}:${r.unit}`, r.rate]));
const defaultRate = (r: PointRate) =>
  DEFAULTS.get(`${r.activityType}:${parseUnit(r.unit) ?? r.unit}`);

/**
 * Editable points-per-unit table for a club or challenge. `rates` are the scope's overrides
 * (possibly empty); rows start from the vocabulary defaults, and Save sends the full table.
 */
export function PointRatesEditor({
  rates,
  onSave,
  saving = false,
}: {
  rates: PointRate[];
  onSave: (rates: PointRate[]) => void;
  saving?: boolean;
}) {
  const [rows, setRows] = useState(() =>
    withDefaultRates(rates).map((r) => ({ ...r, text: String(r.rate) })),
  );
  const invalid = rows.some((r) => r.text === '' || !(Number(r.text) >= 0));

  return (
    <Box>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Activity Type</TableCell>
            <TableCell>Unit</TableCell>
            <TableCell>Points per Unit</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, idx) => {
            const error = row.text === '' || !(Number(row.text) >= 0);
            return (
              <TableRow key={`${row.activityType}:${row.unit}`}>
                <TableCell>
                  {isActivityType(row.activityType)
                    ? ACTIVITY_TYPES[row.activityType].label
                    : row.activityType}
                </TableCell>
                <TableCell>{unitLabel(row.unit)}</TableCell>
                <TableCell>
                  <TextField
                    type="number"
                    size="small"
                    value={row.text}
                    error={error}
                    onChange={(e) =>
                      setRows((all) =>
                        all.map((r, i) => (i === idx ? { ...r, text: e.target.value } : r)),
                      )
                    }
                    sx={{ width: 120 }}
                    slotProps={{ htmlInput: { min: 0, step: 'any' } }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Box sx={{ mt: 2, textAlign: 'right' }}>
        <Button
          variant="contained"
          disabled={saving || invalid}
          startIcon={saving ? <CircularProgress size={18} /> : null}
          onClick={() =>
            onSave(
              rows
                .map(({ activityType, unit, text }) => ({ activityType, unit, rate: Number(text) }))
                .filter((r) => r.rate !== defaultRate(r)),
            )
          }
        >
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </Box>
    </Box>
  );
}
