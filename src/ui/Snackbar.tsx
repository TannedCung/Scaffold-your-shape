'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Alert, Slide, Snackbar, type SlideProps } from '@mui/material';

type Severity = 'success' | 'error' | 'info';

interface Message {
  id: number;
  text: string;
  severity: Severity;
  duration: number;
}

interface SnackbarApi {
  showSuccess: (message: string, duration?: number) => void;
  showError: (message: string, duration?: number) => void;
  showInfo: (message: string, duration?: number) => void;
}

const DEFAULT_DURATION = 6000;
const ERROR_DURATION = 8000;

const SnackbarContext = createContext<SnackbarApi | null>(null);

function SlideUp(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

/** The app's single user-feedback channel: messages queue and show one at a time. */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Message[]>([]);
  const [open, setOpen] = useState(true);
  const nextId = useRef(0);
  const current = queue[0];

  const enqueue = useCallback((text: string, severity: Severity, duration: number) => {
    const id = nextId.current++;
    setQueue((q) => [...q, { id, text, severity, duration }]);
  }, []);

  const api = useMemo<SnackbarApi>(
    () => ({
      showSuccess: (message, duration = DEFAULT_DURATION) => enqueue(message, 'success', duration),
      showError: (message, duration = ERROR_DURATION) => enqueue(message, 'error', duration),
      showInfo: (message, duration = DEFAULT_DURATION) => enqueue(message, 'info', duration),
    }),
    [enqueue],
  );

  const close = (_event?: unknown, reason?: string) => {
    if (reason !== 'clickaway') setOpen(false);
  };

  const showNext = () => {
    setQueue((q) => q.slice(1));
    setOpen(true);
  };

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      {current && (
        <Snackbar
          key={current.id}
          open={open}
          autoHideDuration={current.duration}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          slots={{ transition: SlideUp }}
          slotProps={{ transition: { onExited: showNext } }}
        >
          <Alert
            onClose={close}
            severity={current.severity}
            variant="filled"
            sx={{
              width: '100%',
              borderRadius: 2,
              fontWeight: 500,
              '& .MuiAlert-icon': { fontSize: '1.25rem' },
              '& .MuiAlert-message': { fontSize: '0.875rem', lineHeight: 1.4 },
              ...(current.severity === 'success' && {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '& .MuiAlert-icon, & .MuiIconButton-root': { color: 'primary.contrastText' },
              }),
            }}
          >
            {current.text}
          </Alert>
        </Snackbar>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar(): SnackbarApi {
  const context = useContext(SnackbarContext);
  if (!context) throw new Error('useSnackbar must be used within a SnackbarProvider');
  return context;
}
