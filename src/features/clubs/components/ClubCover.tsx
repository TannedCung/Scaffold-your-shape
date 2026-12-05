import { CardMedia, type SxProps, type Theme } from '@mui/material';

export const CLUB_PLACEHOLDER_IMAGE = '/images/club-wallpaper-placeholder.png';

/** A club's cover image, or the placeholder when it has none. */
export function ClubCover({
  src,
  alt,
  height = 220,
  sx,
}: {
  src: string | null;
  alt: string;
  height?: number | string;
  sx?: SxProps<Theme>;
}) {
  return (
    <CardMedia
      component="img"
      image={src ?? CLUB_PLACEHOLDER_IMAGE}
      alt={alt}
      sx={[
        { height, width: '100%', objectFit: 'cover', bgcolor: 'brand.tint' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
