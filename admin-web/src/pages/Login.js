import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme, alpha } from '@mui/material/styles';
import InputAdornment from '@mui/material/InputAdornment';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import IconButton from '@mui/material/IconButton';
import { AuthService } from '../services';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const theme = useTheme();

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      console.log('Login attempt with:', { username });
      // Gerçek API bağlantısı
      const userData = await AuthService.login(username, password);
      console.log('Login response:', userData);
      
      // Kullanıcı rolü admin mi kontrol et
      if (userData.role === 'admin') {
        // Eğer rememberMe işaretlenmişse, token zaten AuthService içinde localStorage'a kaydedildi
        // Eğer işaretlenmediyse, oturum yalnızca mevcut sekme/tarayıcı oturumu için geçerli olsun
        if (!rememberMe) {
          // Token'ı localStorage'dan al ve sessionStorage'a taşı
          const userStr = localStorage.getItem('user');
          if (userStr) {
            sessionStorage.setItem('user', userStr);
            localStorage.removeItem('user');
          }
        }
        
        onLogin(); // Başarılı bir şekilde login olduktan sonra onLogin fonksiyonunu çağır
      } else {
        // Sadece admin kullanıcılar admin paneline girebilir
        setError('Access denied. Only admin users can access the admin panel.');
        AuthService.logout(); // Rol uygun değilse token'ı temizle
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Login error:', err);
      // Daha detaylı hata mesajı
      if (typeof err === 'string') {
        setError(err);
      } else if (err.response) {
        setError(`Server error: ${err.response.status} - ${err.response.data?.message || err.message}`);
      } else {
        setError(`Error: ${err.message || 'Unknown error occurred'}`);
      }
      setLoading(false);
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Grid container component="main" sx={{ height: '100vh' }}>
      <Grid
        item
        xs={false}
        sm={4}
        md={6}
        sx={{
          backgroundImage: 'url(https://source.unsplash.com/random?factory,manufacturing)',
          backgroundRepeat: 'no-repeat',
          backgroundColor: (t) =>
            t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.background.default,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            backdropFilter: 'blur(2px)',
          }
        }}
      />
      <Grid 
        item 
        xs={12} 
        sm={8} 
        md={6} 
        component={Paper} 
        elevation={0} 
        square
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: theme.palette.background.default
        }}
      >
        <Box
          sx={{
            my: 8,
            mx: { xs: 4, md: 8 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Box 
              component="span" 
              sx={{ 
                width: 35, 
                height: 35, 
                borderRadius: '50%', 
                background: theme.palette.primary.main,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 1.5,
                color: '#fff',
                fontWeight: 900,
                fontSize: '1.2rem'
              }}
            >
              A
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
              Analyzer Admin
            </Typography>
          </Box>

          <Typography component="h1" variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: theme.palette.text.primary }}>
            Welcome Back!
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
            Please sign in to your account
          </Typography>
          
          <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 1, width: '100%', maxWidth: '450px' }}>
            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3, 
                  borderRadius: theme.shape.borderRadius,
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                  color: theme.palette.error.main,
                  '& .MuiAlert-icon': {
                    color: theme.palette.error.main,
                  }
                }}
              >
                {error}
              </Alert>
            )}
            
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label="Username"
              name="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: alpha(theme.palette.common.black, 0.02),
                  borderRadius: theme.shape.borderRadius,
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                },
                '& .MuiInputLabel-root': {
                  color: theme.palette.text.secondary,
                },
              }}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleTogglePasswordVisibility}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: alpha(theme.palette.common.black, 0.02),
                  borderRadius: theme.shape.borderRadius,
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                },
                '& .MuiInputLabel-root': {
                  color: theme.palette.text.secondary,
                },
              }}
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    value="remember" 
                    color="primary" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    sx={{
                      color: theme.palette.text.secondary,
                      '&.Mui-checked': {
                        color: theme.palette.primary.main,
                      },
                    }}
                  />
                }
                label="Remember me"
                sx={{ color: theme.palette.text.secondary }}
              />
              <Typography 
                variant="body2" 
                component="a" 
                href="#" 
                onClick={(e) => e.preventDefault()}
                sx={{ 
                  color: theme.palette.primary.main,
                  textDecoration: 'none',
                  fontWeight: 500,
                  '&:hover': {
                    textDecoration: 'underline',
                  }
                }}
              >
                Forgot password?
              </Typography>
            </Box>
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ 
                py: 1.5,
                mt: 2,
                mb: 4,
                fontSize: '1rem',
                fontWeight: 600,
                boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
                '&:hover': {
                  boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                },
              }}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
            
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                For demo purposes, use: <b>admin</b> / <b>admin123</b>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
};

export default Login; 