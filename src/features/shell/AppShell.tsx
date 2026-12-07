'use client';

import { useState, type ReactNode } from 'react';
import { Box, Fab, Tooltip, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { Add as AddIcon } from '@mui/icons-material';
import { useSession } from 'next-auth/react';
import { useCurrentProfile } from '@/features/profile/hooks';
import { CreateActivityDialog } from '@/features/activities/components/ActivityFormDialog';
import AssistantChat from '@/features/assistant/components/AssistantChat';
import Footer from '@/ui/shell/Footer';
import Header from '@/ui/shell/Header';
import Sidebar from '@/ui/shell/Sidebar';
import { DESKTOP_BREAKPOINT, type ShellUser } from '@/ui/shell/layout';

/** The signed-in app chrome, rendered once by `app/(main)/layout.tsx`. Wires app features into the domain-free shell. */
export default function AppShell({ children }: { children: ReactNode }) {
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up(DESKTOP_BREAKPOINT));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logActivityOpen, setLogActivityOpen] = useState(false);
  const signedIn = useSession().status === 'authenticated';
  // Name and avatar come from the editable profile, not the sign-in provider's copy in the session.
  const { data: profile } = useCurrentProfile({ enabled: signedIn });
  const user: ShellUser | null = signedIn
    ? {
        name: profile?.name ?? null,
        email: profile?.email ?? null,
        image: profile?.avatarUrl ?? null,
      }
    : null;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        user={user}
        persistent={isDesktop}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header
          user={user}
          sidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onLogActivity={() => setLogActivityOpen(true)}
        />
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          {children}
        </Box>
        <Footer />
      </Box>

      {user && (
        <Tooltip title="Log Activity">
          <Fab
            aria-label="Log activity"
            onClick={() => setLogActivityOpen(true)}
            sx={{
              position: 'fixed',
              bottom: 20,
              left: 20,
              display: { xs: 'flex', sm: 'none' },
              zIndex: (theme) => theme.zIndex.drawer - 1,
            }}
          >
            <AddIcon />
          </Fab>
        </Tooltip>
      )}
      <CreateActivityDialog open={logActivityOpen} onClose={() => setLogActivityOpen(false)} />
      <AssistantChat />
    </Box>
  );
}
