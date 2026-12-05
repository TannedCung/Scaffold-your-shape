'use client';

import React, { useState } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Avatar,
  Divider,
  Collapse,
} from '@mui/material';
import {
  DashboardOutlined as DashboardIcon,
  DirectionsRunOutlined as ActivitiesIcon,
  PeopleOutlined as ClubIcon,
  EmojiEventsOutlined as ChallengesIcon,
  PersonOutlined as ProfileIcon,
  FitnessCenterOutlined as FitnessIcon,
  SportsGymnasticsOutlined as WorkoutIcon,
  FitnessCenterOutlined as ExercisesIcon,
  CalendarMonthOutlined as PlansIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface SidebarProps {
  isMobile: boolean;
  open: boolean;
  onClose: () => void;
  width?: number;
}

export default function Sidebar({ isMobile, open, onClose, width = 280 }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [workoutExpanded, setWorkoutExpanded] = useState(
    pathname?.startsWith('/workouts') || false,
  );

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Activities', icon: <ActivitiesIcon />, path: '/activities' },
    { text: 'Club', icon: <ClubIcon />, path: '/club' },
    { text: 'Challenges', icon: <ChallengesIcon />, path: '/challenges' },
    { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
  ];

  const workoutSubItems = [
    { text: 'Exercises', icon: <ExercisesIcon />, path: '/workouts/exercises' },
    { text: 'Workout Plans', icon: <PlansIcon />, path: '/workouts/plans', disabled: true },
  ];

  const drawerContent = (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          backgroundColor: 'background.default',
        }}
      >
        <Box
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: isMobile ? 'space-between' : 'center',
            backgroundColor: 'brand.forest',
            color: 'common.white',
            m: 1.5,
            borderRadius: '20px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FitnessIcon sx={{ mr: 1, color: 'brand.mint' }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 'bold',
              }}
            >
              Scaffold Your Shape
            </Typography>
          </Box>
          {isMobile && (
            <IconButton edge="end" color="inherit" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          )}
        </Box>

        {session?.user && (
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar
              src={session.user.image || undefined}
              alt={session.user.name || 'User'}
              sx={{ mr: 2 }}
            />
            <Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 'bold',
                }}
              >
                {session.user.name}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {session.user.email}
              </Typography>
            </Box>
          </Box>
        )}

        <Divider />

        <List sx={{ flexGrow: 1, pt: 1 }}>
          {menuItems.map((item) => {
            const isSelected = pathname === item.path || pathname?.startsWith(item.path);
            return (
              <ListItem key={item.text} disablePadding>
                <Link
                  href={item.path}
                  passHref
                  style={{ width: '100%', textDecoration: 'none', color: 'inherit' }}
                >
                  <ListItemButton
                    selected={isSelected}
                    sx={{
                      borderRadius: '16px',
                      mx: 1,
                      '&.Mui-selected': {
                        backgroundColor: 'rgba(47, 114, 98, 0.12)',
                        color: 'primary.main',
                        '&:hover': {
                          backgroundColor: 'rgba(47, 114, 98, 0.18)',
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 45,
                        color: isSelected ? 'primary.main' : 'inherit',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.text} />
                  </ListItemButton>
                </Link>
              </ListItem>
            );
          })}

          {/* Workout Menu with Submenu */}
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => setWorkoutExpanded(!workoutExpanded)}
              selected={pathname?.startsWith('/workouts')}
              sx={{
                borderRadius: '16px',
                mx: 1,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(47, 114, 98, 0.12)',
                  color: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'rgba(47, 114, 98, 0.18)',
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 45,
                  color: pathname?.startsWith('/workouts') ? 'primary.main' : 'inherit',
                }}
              >
                <WorkoutIcon />
              </ListItemIcon>
              <ListItemText primary="Workout" />
              {workoutExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </ListItemButton>
          </ListItem>

          {/* Workout Submenu */}
          <Collapse in={workoutExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {workoutSubItems.map((subItem) => {
                const isSelected = pathname === subItem.path || pathname?.startsWith(subItem.path);
                return (
                  <ListItem key={subItem.text} disablePadding>
                    <Link
                      href={subItem.disabled ? '#' : subItem.path}
                      passHref
                      style={{
                        width: '100%',
                        textDecoration: 'none',
                        color: 'inherit',
                        pointerEvents: subItem.disabled ? 'none' : 'auto',
                      }}
                    >
                      <ListItemButton
                        selected={isSelected}
                        disabled={subItem.disabled}
                        sx={{
                          borderRadius: '16px',
                          mx: 1,
                          ml: 3,
                          '&.Mui-selected': {
                            backgroundColor: 'rgba(47, 114, 98, 0.12)',
                            color: 'primary.main',
                            '&:hover': {
                              backgroundColor: 'rgba(47, 114, 98, 0.18)',
                            },
                          },
                          '&.Mui-disabled': {
                            opacity: 0.5,
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 40,
                            color: isSelected ? 'primary.main' : 'inherit',
                          }}
                        >
                          {subItem.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={subItem.text}
                          slotProps={{
                            primary: {
                              sx: { fontSize: '0.9rem' },
                            },
                          }}
                        />
                      </ListItemButton>
                    </Link>
                  </ListItem>
                );
              })}
            </List>
          </Collapse>
        </List>

        <Box sx={{ p: 2 }}>
          <Typography
            variant="caption"
            align="center"
            sx={{
              color: 'text.secondary',
              display: 'block',
            }}
          >
            &copy; {new Date().getFullYear()} Scaffold Your Shape
          </Typography>
        </Box>
      </Box>
    </>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={isMobile && open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            width: width,
            boxSizing: 'border-box',
            boxShadow: 8,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="persistent"
        open={!isMobile && open}
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: open ? width : 0,
          flexShrink: 0,
          transition: (theme) =>
            theme.transitions.create('width', {
              easing: theme.transitions.easing.easeOut,
              duration: theme.transitions.duration.standard,
            }),
          '& .MuiDrawer-paper': {
            width: width,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: (theme) =>
              theme.transitions.create('width', {
                easing: theme.transitions.easing.easeOut,
                duration: theme.transitions.duration.standard,
              }),
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}
