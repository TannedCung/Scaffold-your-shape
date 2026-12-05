'use client';

import { Button, type ButtonProps } from '@mui/material';
import Link from 'next/link';

/**
 * A MUI Button that navigates with `next/link`. Server components use this instead of
 * `component={Link}`, because a component cannot be passed as a prop across the client boundary.
 */
export function LinkButton(props: Omit<ButtonProps<typeof Link>, 'component'>) {
  return <Button component={Link} {...props} />;
}
