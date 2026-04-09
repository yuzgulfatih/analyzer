import React from 'react';
import { Box, Container, Typography, Button, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { useTheme, alpha } from '@mui/material/styles';

const NotFound = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Container maxWidth="md">
      <Paper
        elevation={0}
        sx={{
          mt: 8,
          p: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          borderRadius: theme.shape.borderRadius * 1.5,
          border: '1px solid',
          borderColor: alpha(theme.palette.divider, 0.1),
          boxShadow: `0 3px 15px ${alpha(theme.palette.common.black, 0.05)}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box
          sx={{
            width: 120,
            height: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            backgroundColor: alpha(theme.palette.error.main, 0.1),
            mb: 4,
          }}
        >
          <ErrorOutlineIcon sx={{ fontSize: 64, color: theme.palette.error.main }} />
        </Box>
        
        <Typography 
          variant="h1" 
          component="h1" 
          gutterBottom 
          sx={{ 
            fontWeight: 700, 
            color: theme.palette.text.primary,
            fontSize: { xs: '4rem', md: '6rem' },
            mb: 2,
          }}
        >
          404
        </Typography>
        
        <Typography 
          variant="h4" 
          component="h2" 
          gutterBottom
          sx={{ 
            fontWeight: 600,
            color: theme.palette.text.primary,
            mb: 3,
          }}
        >
          Page Not Found
        </Typography>
        
        <Typography 
          variant="body1" 
          color="text.secondary" 
          paragraph 
          sx={{ 
            maxWidth: 500, 
            mb: 4,
            fontSize: '1.1rem',
            lineHeight: 1.6,
          }}
        >
          The page you are looking for might have been removed, had its name changed, 
          or is temporarily unavailable.
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate(-1)}
            sx={{ 
              px: 3, 
              py: 1.2,
              fontWeight: 500,
              borderColor: alpha(theme.palette.primary.main, 0.5),
              '&:hover': {
                borderColor: theme.palette.primary.main,
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
              }
            }}
          >
            Go Back
          </Button>
          
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/')}
            sx={{ 
              px: 3, 
              py: 1.2,
              fontWeight: 500,
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
              '&:hover': {
                boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`,
              }
            }}
          >
            Go to Dashboard
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFound; 