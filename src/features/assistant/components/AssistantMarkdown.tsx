'use client';

import ReactMarkdown, { type Components } from 'react-markdown';
import { Box, Typography } from '@mui/material';

const listItemText = { fontSize: '0.875rem', lineHeight: 1.4 };

const components: Components = {
  p: ({ children }) => (
    <Typography
      variant="body2"
      sx={{
        ...listItemText,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        m: 0,
        '&:not(:last-child)': { mb: 1 },
      }}
    >
      {children}
    </Typography>
  ),
  strong: ({ children }) => (
    <Box component="strong" sx={{ fontWeight: 'bold' }}>
      {children}
    </Box>
  ),
  em: ({ children }) => (
    <Box component="em" sx={{ fontStyle: 'italic' }}>
      {children}
    </Box>
  ),
  code: ({ children }) => (
    <Box
      component="code"
      sx={{
        bgcolor: 'action.hover',
        px: 0.5,
        py: 0.25,
        borderRadius: 0.5,
        fontFamily: 'monospace',
        fontSize: '0.85em',
      }}
    >
      {children}
    </Box>
  ),
  ul: ({ children }) => (
    <Box component="ul" sx={{ my: 1, pl: 2.5 }}>
      {children}
    </Box>
  ),
  ol: ({ children }) => (
    <Box component="ol" sx={{ my: 1, pl: 2.5 }}>
      {children}
    </Box>
  ),
  li: ({ children }) => (
    <Box component="li" sx={{ ...listItemText, mb: 0.5 }}>
      {children}
    </Box>
  ),
  blockquote: ({ children }) => (
    <Box
      component="blockquote"
      sx={{
        borderLeft: 3,
        borderColor: 'primary.main',
        pl: 1.5,
        my: 1,
        mx: 0,
        fontStyle: 'italic',
        opacity: 0.8,
      }}
    >
      {children}
    </Box>
  ),
  h1: ({ children }) => (
    <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 1, mb: 0.5, fontSize: '1rem' }}>
      {children}
    </Typography>
  ),
  h2: ({ children }) => (
    <Typography
      variant="subtitle1"
      sx={{ fontWeight: 'bold', mt: 0.75, mb: 0.375, fontSize: '0.9rem' }}
    >
      {children}
    </Typography>
  ),
  h3: ({ children }) => (
    <Typography
      variant="subtitle2"
      sx={{ fontWeight: 'bold', mt: 0.5, mb: 0.25, fontSize: '0.85rem' }}
    >
      {children}
    </Typography>
  ),
};

/** Renders an assistant reply (Markdown) with the chat's typography. */
export default function AssistantMarkdown({ text }: { text: string }) {
  return <ReactMarkdown components={components}>{text}</ReactMarkdown>;
}
