import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import { CircularProgress } from '@mui/material';

// Pages - we'll create these next
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Users from './pages/Users';
import Machines from './pages/Machines';
import NotFound from './pages/NotFound';
import Surveys from './pages/Surveys';
import SurveyDetail from './pages/SurveyDetail';
import SurveyAnswers from './pages/SurveyAnswers';
import Scores from './pages/Scores';

// Components
import AppHeader from './components/AppHeader';
import Sidebar from './components/Sidebar';

// Services
import { AuthService } from './services';

// Create a theme based on Figma design - Light mode version
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6E62E5', // Purple from Figma
      light: '#9D94FF',
      dark: '#4B3FBF',
      contrastText: '#fff',
    },
    secondary: {
      main: '#374264', // Dark blue from Figma
    },
    background: {
      default: '#F8F9FC', // Light background from Figma
      paper: '#FFFFFF', // White for components
    },
    text: {
      primary: '#2A2E48', // Dark text
      secondary: '#6B7280', // Gray text for secondary information
    },
    error: {
      main: '#FF5252', // Red for errors
    },
    warning: {
      main: '#FFB547', // Orange/Yellow for warnings
    },
    info: {
      main: '#4694F8', // Blue for information
    },
    success: {
      main: '#4CAF50', // Green for success
    },
    divider: 'rgba(0, 0, 0, 0.08)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
        },
        containedPrimary: {
          boxShadow: '0 4px 10px rgba(110, 98, 229, 0.3)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundImage: 'none',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
  },
});

function App() {
  const [open, setOpen] = React.useState(true);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  // Login işlemi
  const handleLogin = () => {
    // Login sonrası isAuthenticated state'ini güncelle
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    AuthService.logout(); // Ensure we clear local storage
    setIsAuthenticated(false);
  };

  const toggleDrawer = () => {
    setOpen(!open);
  };

  useEffect(() => {
    const checkAuthentication = async () => {
      setIsLoading(true);
      try {
        // Check if we have a user in local storage with a token
        if (AuthService.isAuthenticated()) {
          // Verify token validity with backend
          const isValid = await AuthService.checkTokenValidity();
          setIsAuthenticated(isValid);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <CircularProgress />
          </Box>
        ) : isAuthenticated ? (
          <Box sx={{ display: 'flex' }}>
            <AppHeader open={open} toggleDrawer={toggleDrawer} onLogout={handleLogout} />
            <Sidebar open={open} toggleDrawer={toggleDrawer} />
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                height: '100vh',
                overflow: 'auto',
                pt: 8, // padding top to account for app bar
                px: 3, // padding left/right
                backgroundColor: theme.palette.background.default,
              }}
            >
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/users" element={<Users />} />
                <Route path="/machines" element={<Machines />} />
                <Route path="/surveys" element={<Surveys />} />
                <Route path="/surveys/:id" element={<SurveyDetail />} />
                <Route path="/surveyAnswer" element={<SurveyAnswers />} />
                <Route path="/scores" element={<Scores />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Box>
          </Box>
        ) : (
          <Routes>
            <Route path="*" element={<Login onLogin={handleLogin} />} />
          </Routes>
        )}
      </Router>
    </ThemeProvider>
  );
}

export default App;
