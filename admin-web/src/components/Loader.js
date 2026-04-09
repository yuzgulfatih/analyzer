import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Simple loader component that displays a centered loading indicator
 * @param {Object} props - Component props
 * @param {string} [props.message='Loading...'] - Optional message to display below the spinner
 * @returns {JSX.Element} Loader component
 */
const Loader = ({ message = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        minHeight: '200px',
        width: '100%',
        p: 3
      }}
    >
      <CircularProgress size={40} thickness={4} />
      {message && (
        <Typography 
          variant="body1" 
          color="text.secondary" 
          sx={{ mt: 2 }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default Loader; 