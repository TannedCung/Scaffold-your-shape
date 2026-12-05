import type { SxProps, Theme } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { LinkButton } from './LinkButton';

/** Small muted "← Back to …" link shown above a page's main card. */
export function BackButton({
  href,
  label,
  sx,
}: {
  href: string;
  label: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <LinkButton
      href={href}
      startIcon={<ArrowBackIcon />}
      size="small"
      sx={[{ color: 'text.secondary' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {label}
    </LinkButton>
  );
}
