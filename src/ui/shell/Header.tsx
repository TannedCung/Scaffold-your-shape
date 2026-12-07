'use client';

import { useState, type MouseEvent } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  ChevronLeft as ChevronLeftIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { paths, site } from '@/config/site';
import type { ShellUser } from './layout';

interface HeaderProps {
  user: ShellUser | null;
  sidebarOpen: boolean;
  onMenuClick: () => void;
  onLogActivity: () => void;
}

export default function Header({ user, sidebarOpen, onMenuClick, onLogActivity }: HeaderProps) {
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const closeAccountMenu = () => setAccountAnchor(null);

  return (
    <AppBar position="sticky">
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          sx={{ mr: 2 }}
        >
          {sidebarOpen ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>

        <Typography
          variant="h6"
          component={Link}
          href={user ? site.homePath : '/'}
          sx={{
            display: { xs: 'none', sm: 'block' },
            fontWeight: 'bold',
            color: 'primary.main',
            textDecoration: 'none',
          }}
        >
          {site.name}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        {user ? (
          <>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={onLogActivity}
              sx={{ mr: 2, display: { xs: 'none', sm: 'flex' } }}
            >
              Log Activity
            </Button>

            <Tooltip title="Account">
              <IconButton
                onClick={(event: MouseEvent<HTMLElement>) => setAccountAnchor(event.currentTarget)}
                size="small"
                sx={{ p: 0 }}
              >
                <Avatar alt={user.name ?? 'User'} src={user.image ?? undefined} />
              </IconButton>
            </Tooltip>
            <Menu anchorEl={accountAnchor} open={Boolean(accountAnchor)} onClose={closeAccountMenu}>
              <MenuItem component={Link} href={paths.profile} onClick={closeAccountMenu}>
                Profile
              </MenuItem>
              <MenuItem component={Link} href={paths.activities} onClick={closeAccountMenu}>
                My Activities
              </MenuItem>
              <MenuItem
                onClick={() => {
                  closeAccountMenu();
                  signOut();
                }}
              >
                Logout
              </MenuItem>
            </Menu>

            <Button
              href={site.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              size="small"
              sx={{
                ml: 3,
                borderColor: 'primary.main',
                color: 'primary.main',
                '&:hover': { borderColor: 'primary.dark', bgcolor: 'action.hover' },
              }}
            >
              GitHub
            </Button>
          </>
        ) : (
          <Button component={Link} href={site.signInPath} variant="contained">
            Sign In
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
