'use client';

import { useState } from 'react';
import {
  Avatar,
  Box,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import type { SvgIconComponent } from '@mui/icons-material';
import {
  Close as CloseIcon,
  DashboardOutlined,
  DirectionsRunOutlined,
  EmojiEventsOutlined,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  FitnessCenterOutlined,
  PeopleOutlined,
  PersonOutlined,
  SportsGymnasticsOutlined,
} from '@mui/icons-material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  NAV_ITEMS,
  isUnderPath,
  site,
  type NavGroup,
  type NavIcon,
  type NavLink,
} from '@/config/site';
import { SIDEBAR_WIDTH, type ShellUser } from './layout';

const NAV_ICONS: Record<NavIcon, SvgIconComponent> = {
  dashboard: DashboardOutlined,
  activities: DirectionsRunOutlined,
  club: PeopleOutlined,
  challenges: EmojiEventsOutlined,
  profile: PersonOutlined,
  workout: SportsGymnasticsOutlined,
  exercises: FitnessCenterOutlined,
};

const itemSx = { borderRadius: '16px', mx: 1 } as const;

function NavLinkItem({
  item,
  pathname,
  nested,
}: {
  item: NavLink;
  pathname: string;
  nested?: boolean;
}) {
  const Icon = NAV_ICONS[item.icon];
  return (
    <ListItemButton
      component={Link}
      href={item.href}
      selected={isUnderPath(pathname, item.href)}
      sx={nested ? { ...itemSx, ml: 3 } : itemSx}
    >
      <ListItemIcon sx={{ minWidth: nested ? 40 : 45, color: 'inherit' }}>
        <Icon />
      </ListItemIcon>
      <ListItemText
        primary={item.label}
        slotProps={nested ? { primary: { sx: { fontSize: '0.9rem' } } } : undefined}
      />
    </ListItemButton>
  );
}

function NavGroupItem({ group, pathname }: { group: NavGroup; pathname: string }) {
  const active = group.children.some((child) => isUnderPath(pathname, child.href));
  const [expanded, setExpanded] = useState(active);
  const Icon = NAV_ICONS[group.icon];
  return (
    <>
      <ListItemButton onClick={() => setExpanded(!expanded)} selected={active} sx={itemSx}>
        <ListItemIcon sx={{ minWidth: 45, color: 'inherit' }}>
          <Icon />
        </ListItemIcon>
        <ListItemText primary={group.label} />
        {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
      </ListItemButton>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <List disablePadding>
          {group.children.map((child) => (
            <NavLinkItem key={child.href} item={child} pathname={pathname} nested />
          ))}
        </List>
      </Collapse>
    </>
  );
}

interface SidebarProps {
  user: ShellUser | null;
  /** Persistent column (desktop) vs. modal drawer (mobile). */
  persistent: boolean;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ user, persistent, open, onClose }: SidebarProps) {
  const pathname = usePathname() ?? '';

  const content = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          p: 2,
          m: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: persistent ? 'center' : 'space-between',
          bgcolor: 'brand.forest',
          color: 'common.white',
          borderRadius: '20px',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <FitnessCenterOutlined sx={{ mr: 1, color: 'brand.mint' }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            {site.name}
          </Typography>
        </Box>
        {!persistent && (
          <IconButton edge="end" color="inherit" onClick={onClose} aria-label="Close navigation">
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      {user && (
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
          <Avatar src={user.image ?? undefined} alt={user.name ?? 'User'} sx={{ mr: 2 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" noWrap sx={{ fontWeight: 'bold' }}>
              {user.name}
            </Typography>
            <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
              {user.email}
            </Typography>
          </Box>
        </Box>
      )}

      <Divider />

      <List component="nav" sx={{ flexGrow: 1, pt: 1 }}>
        {NAV_ITEMS.map((item) =>
          'children' in item ? (
            <NavGroupItem key={item.label} group={item} pathname={pathname} />
          ) : (
            <NavLinkItem key={item.href} item={item} pathname={pathname} />
          ),
        )}
      </List>
    </Box>
  );

  if (!persistent) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxShadow: 8 } }}
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="persistent"
      open={open}
      sx={{
        width: open ? SIDEBAR_WIDTH : 0,
        flexShrink: 0,
        transition: (theme) =>
          theme.transitions.create('width', {
            easing: theme.transitions.easing.easeOut,
            duration: theme.transitions.duration.standard,
          }),
        '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, borderRight: 1, borderColor: 'divider' },
      }}
    >
      {content}
    </Drawer>
  );
}
