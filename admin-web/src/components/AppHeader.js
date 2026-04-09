import React, { useState, useEffect } from 'react';
import { styled, useTheme } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import Badge from '@mui/material/Badge';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SearchIcon from '@mui/icons-material/Search';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import AuthService from '../services/auth.service';

const drawerWidth = 260;

// Styled components
const StyledAppBar = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
  backgroundColor: theme.palette.background.paper,
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

// Search component
const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.black, 0.04),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.black, 0.08),
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: 'auto',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.text.secondary,
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: theme.palette.text.primary,
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: {
      width: '20ch',
    },
  },
}));

const AppHeader = ({ open, toggleDrawer, onLogout }) => {
  const theme = useTheme();
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    // Component yüklendiğinde kullanıcı bilgilerini al
    const currentUser = AuthService.getCurrentUser();
    console.log('Current user data:', currentUser);
    setUser(currentUser);
  }, []);
  
  // Kullanıcı adı ve soyadını oluştur - sunucudan gelen bilgilerle uyumlu olarak
  let displayName = 'User';
  if (user) {
    console.log('User info:', user);
    // Öncelikle isim ve soyisim olup olmadığını kontrol et
    if (user.name || user.surname) {
      displayName = `${user.name || ''} ${user.surname || ''}`.trim();
    } 
    // Eğer isim soyisim yoksa email'i kullan
    else if (user.email) {
      displayName = user.email;
    } 
    // Hiçbiri yoksa userId veya ekstra kontrol olarak username kullan
    else if (user.userId) {
      displayName = `User #${user.userId}`;
    } else if (user.username) {
      displayName = user.username;
    }
  }
  
  return (
    <StyledAppBar position="fixed" open={open}>
      <Toolbar>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="open drawer"
          onClick={toggleDrawer}
          sx={{
            marginRight: '36px',
            ...(open && { display: 'none' }),
            color: theme.palette.text.secondary,
          }}
        >
          <MenuIcon />
        </IconButton>
        <Typography
          component="h1"
          variant="h5"
          color="inherit"
          noWrap
          sx={{ 
            flexGrow: 1, 
            display: { xs: 'none', sm: 'block' },
            fontWeight: 600,
            color: theme.palette.text.primary,
          }}
        >
          Dashboard
        </Typography>
        
        <Search>
          <SearchIconWrapper>
            <SearchIcon />
          </SearchIconWrapper>
          <StyledInputBase
            placeholder="Search…"
            inputProps={{ 'aria-label': 'search' }}
          />
        </Search>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Notifications">
            <IconButton 
              color="inherit" 
              sx={{ 
                color: theme.palette.text.secondary,
                '&:hover': {
                  color: theme.palette.primary.main,
                },
              }}
            >
              <Badge badgeContent={4} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Profile">
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              ml: 2,
              mr: 1,
              padding: '4px 10px',
              borderRadius: '40px',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.15),
              },
              cursor: 'pointer',
            }}>
              <Avatar 
                alt={displayName} 
                src={user?.image || "/static/images/avatar/1.jpg"} 
                sx={{ 
                  width: 32, 
                  height: 32, 
                  bgcolor: theme.palette.primary.main,
                  border: `2px solid ${theme.palette.primary.main}`,
                }}
              />
              <Box sx={{ ml: 1, display: { xs: 'none', md: 'block' } }}>
                <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                  {displayName}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                  {user?.role || 'Administrator'}
                </Typography>
              </Box>
            </Box>
          </Tooltip>
          
          <Tooltip title="Logout">
            <IconButton 
              color="inherit" 
              onClick={onLogout} 
              sx={{ 
                ml: 1,
                color: theme.palette.text.secondary,
                '&:hover': {
                  color: theme.palette.error.main,
                },
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </StyledAppBar>
  );
};

export default AppHeader; 