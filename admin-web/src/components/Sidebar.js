import React from 'react';
import { styled } from '@mui/material/styles';
import { Link, useLocation } from 'react-router-dom';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import LayersIcon from '@mui/icons-material/Layers';
import SettingsIcon from '@mui/icons-material/Settings';
import FactoryIcon from '@mui/icons-material/Factory';
import BuildIcon from '@mui/icons-material/Build';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import Badge from '@mui/material/Badge';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useTheme, alpha } from '@mui/material/styles';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

const drawerWidth = 260;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
  backgroundColor: theme.palette.background.paper,
  borderRight: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
  boxShadow: '0 0 15px rgba(0, 0, 0, 0.05)',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
  backgroundColor: theme.palette.background.paper,
  borderRight: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
  boxShadow: '0 0 15px rgba(0, 0, 0, 0.05)',
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(0, 2),
  minHeight: 70,
  ...theme.mixins.toolbar,
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  }),
);

// Navigation items definition based on Figma design
const mainNavItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Users', icon: <PeopleIcon />, path: '/users', badge: 3 },
  { text: 'Factories', icon: <FactoryIcon />, path: '/factories' },
  { text: 'Machines', icon: <BuildIcon />, path: '/machines' },
  { text: 'Surveys', icon: <AssignmentIcon />, path: '/surveys' },
  { text: 'Survey Answers', icon: <LayersIcon />, path: '/surveyAnswer' },
  { text: 'Scores', icon: <EmojiEventsIcon />, path: '/scores' },
  { text: 'Reports', icon: <BarChartIcon />, path: '/reports' },
];

const secondaryNavItems = [
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
  { text: 'Help Center', icon: <HelpOutlineIcon />, path: '/help' },
];

const Sidebar = ({ open, toggleDrawer }) => {
  const location = useLocation();
  const theme = useTheme();
  
  return (
    <Drawer variant="permanent" open={open}>
      <DrawerHeader>
        <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          {open && (
            <Typography variant="h6" component="div" sx={{ 
              color: theme.palette.primary.main, 
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center'
            }}>
              <Box 
                component="span" 
                sx={{ 
                  width: 30, 
                  height: 30, 
                  borderRadius: '50%', 
                  background: theme.palette.primary.main,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 1.5,
                  color: '#fff',
                  fontWeight: 900
                }}
              >
                A
              </Box>
              Analyzer
            </Typography>
          )}
        </Box>
        <IconButton onClick={toggleDrawer} sx={{ color: theme.palette.text.secondary }}>
          <ChevronLeftIcon />
        </IconButton>
      </DrawerHeader>
      <Divider sx={{ borderColor: alpha(theme.palette.divider, 0.8) }} />
      
      <Box sx={{ px: 2, py: 3 }}>
        <List component="nav" sx={{ px: 0 }}>
          {mainNavItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ 
              display: 'block',
              mb: 0.5,
            }} component={Link} to={item.path}>
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? 'initial' : 'center',
                  px: 2.5,
                  borderRadius: '10px',
                  bgcolor: location.pathname === item.path 
                    ? alpha(theme.palette.primary.main, 0.1)
                    : 'transparent',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : 'auto',
                    justifyContent: 'center',
                    color: location.pathname === item.path 
                      ? theme.palette.primary.main 
                      : theme.palette.text.secondary,
                  }}
                >
                  {item.badge ? (
                    <Badge badgeContent={item.badge} color="error">
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  sx={{ 
                    opacity: open ? 1 : 0,
                    color: location.pathname === item.path 
                      ? theme.palette.primary.main 
                      : theme.palette.text.primary,
                    '& .MuiTypography-root': { 
                      fontWeight: location.pathname === item.path ? 600 : 400,
                      fontSize: '0.95rem',
                    },
                  }} 
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        
        <Divider sx={{ my: 3, borderColor: alpha(theme.palette.divider, 0.8) }} />
        
        <Typography variant="subtitle2" color="text.secondary" sx={{ px: 2, mb: 1, fontWeight: 500, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {open ? 'Support' : ''}
        </Typography>
        
        <List component="nav" sx={{ px: 0 }}>
          {secondaryNavItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ 
              display: 'block',
              mb: 0.5,
            }} component={Link} to={item.path}>
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? 'initial' : 'center',
                  px: 2.5,
                  borderRadius: '10px',
                  bgcolor: location.pathname === item.path 
                    ? alpha(theme.palette.primary.main, 0.1)
                    : 'transparent',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : 'auto',
                    justifyContent: 'center',
                    color: location.pathname === item.path 
                      ? theme.palette.primary.main 
                      : theme.palette.text.secondary,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  sx={{ 
                    opacity: open ? 1 : 0,
                    color: location.pathname === item.path 
                      ? theme.palette.primary.main 
                      : theme.palette.text.primary,
                    '& .MuiTypography-root': { 
                      fontWeight: location.pathname === item.path ? 600 : 400,
                      fontSize: '0.95rem',
                    },
                  }} 
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar; 