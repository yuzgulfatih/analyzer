import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputAdornment,
  InputLabel,
  FormControlLabel,
  Switch,
  Chip,
  Toolbar,
  Tooltip,
  alpha,
  CircularProgress,
  Alert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import SpeedIcon from '@mui/icons-material/Speed';
import SettingsIcon from '@mui/icons-material/Settings';
import { MachineService } from '../services';

// Styled search field
const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.primary.main, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.25),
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
}));

const StyledInputBase = styled(TextField)(({ theme }) => ({
  color: 'inherit',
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

// Get color for status chip
const getStatusColor = (status) => {
  switch (status) {
    case 'active':
      return 'success';
    case 'inactive':
      return 'default';
    case 'maintenance':
      return 'warning';
    case 'error':
      return 'error';
    default:
      return 'default';
  }
};

const Machines = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    speed: '',
    status: 'active'
  });

  // Makinelerin yüklendiği useEffect
  useEffect(() => {
    fetchMachines();
  }, []);

  // Tüm makineleri çekme fonksiyonu
  const fetchMachines = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Mevcut kullanıcının fabrikasındaki tüm makineleri al
      const response = await MachineService.getAllMachinesByFactory();
      console.log('Fetched machines:', response);
      
      // API'den gelen makinelere status alanı ekleyelim (eğer yoksa)
      const machinesWithStatus = response.map(machine => ({
        ...machine,
        status: machine.status || 'active'
      }));
      
      setMachines(machinesWithStatus);
      
    } catch (err) {
      console.error('Error fetching machines:', err);
      setError(err.message || 'Failed to fetch machines');
    } finally {
      setLoading(false);
    }
  };

  // Handle search term change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  // Filter machines based on search term
  const filteredMachines = machines.filter((machine) => {
    const textMatch = 
      machine.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return textMatch;
  });

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle dialog open for add/edit
  const handleOpenDialog = (machine = null) => {
    if (machine) {
      setSelectedMachine(machine);
      setFormData({
        name: machine.name || '',
        speed: machine.speed || '',
        status: machine.status || 'active'
      });
    } else {
      setSelectedMachine(null);
      setFormData({
        name: '',
        speed: '',
        status: 'active'
      });
    }
    setOpenDialog(true);
  };

  // Handle dialog close
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedMachine(null);
    setError(null);
  };

  // Handle delete dialog open
  const handleOpenDeleteDialog = (machine) => {
    setSelectedMachine(machine);
    setOpenDeleteDialog(true);
  };

  // Handle delete dialog close
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedMachine(null);
    setError(null);
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle status switch change
  const handleStatusChange = (e) => {
    setFormData({
      ...formData,
      status: e.target.checked ? 'active' : 'inactive',
    });
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Form doğrulama
      if (!formData.name) {
        setError('Machine name is required');
        setLoading(false);
        return;
      }
      
      // Speed değerini sayıya dönüştür
      const machineData = {
        ...formData,
        speed: formData.speed ? parseInt(formData.speed, 10) : 0
      };
      
      if (selectedMachine) {
        // Mevcut makineyi güncelle
        console.log(`Updating machine with ID: ${selectedMachine.id}`, machineData);
        await MachineService.updateMachine(selectedMachine.id, machineData);
      } else {
        // Yeni makine ekle
        console.log('Creating new machine:', machineData);
        await MachineService.createMachine(machineData);
      }
      
      // Makine listesini yeniden yükle
      await fetchMachines();
      
      handleCloseDialog();
    } catch (err) {
      console.error(selectedMachine ? 'Error updating machine:' : 'Error adding machine:', err);
      setError(typeof err === 'string' ? err : err.message || 'An error occurred during the operation');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete machine
  const handleDeleteMachine = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!selectedMachine || !selectedMachine.id) {
        setError('Cannot delete: No machine selected or invalid machine ID');
        return;
      }
      
      // Makineyi sil
      console.log(`Attempting to delete machine with ID: ${selectedMachine.id}`);
      await MachineService.deleteMachine(selectedMachine.id);
      
      // Makine listesini yeniden yükle
      await fetchMachines();
      
      handleCloseDeleteDialog();
    } catch (err) {
      console.error('Error deleting machine:', err);
      setError(typeof err === 'string' ? err : err.message || 'Failed to delete machine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ flexGrow: 1, py: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom color="text.primary">
        Machine Management
      </Typography>

      {error && !openDialog && !openDeleteDialog && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ width: '100%', mb: 2 }}>
        <Toolbar sx={{ pl: { sm: 2 }, pr: { xs: 1, sm: 1 } }}>
          <Search>
            <SearchIconWrapper>
              <SearchIcon />
            </SearchIconWrapper>
            <StyledInputBase
              placeholder="Search machines..."
              value={searchTerm}
              onChange={handleSearchChange}
              variant="standard"
              fullWidth
            />
          </Search>
          <Box sx={{ flexGrow: 1 }} />
          <Box>
            <Tooltip title="Add Machine">
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                sx={{ borderRadius: 2 }}
              >
                Add Machine
              </Button>
            </Tooltip>
          </Box>
        </Toolbar>

        {loading && machines.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table sx={{ minWidth: 650 }} aria-label="machines table">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Speed</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Created At</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMachines.length > 0 ? (
                    filteredMachines
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((machine) => (
                        <TableRow
                          key={machine.id}
                          sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                        >
                          <TableCell component="th" scope="row">
                            {machine.name}
                          </TableCell>
                          <TableCell>{machine.speed || 'N/A'}</TableCell>
                          <TableCell>
                            <Chip
                              label={machine.status || 'inactive'}
                              color={getStatusColor(machine.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {new Date(machine.createDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Edit">
                              <IconButton
                                aria-label="edit"
                                onClick={() => handleOpenDialog(machine)}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                aria-label="delete"
                                onClick={() => handleOpenDeleteDialog(machine)}
                                color="error"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        {loading ? 'Loading machines...' : 'No machines found'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredMachines.length}
              rowsPerPage={rowsPerPage}
              page={filteredMachines.length <= page * rowsPerPage && page > 0 ? 0 : page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit Machine Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedMachine ? `Edit Machine: ${selectedMachine.name}` : 'Add New Machine'}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2, mt: 1 }}>
              {error}
            </Alert>
          )}
          
          <TextField
            autoFocus
            margin="dense"
            name="name"
            label="Machine Name"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.name}
            onChange={handleInputChange}
            error={!formData.name}
            helperText={!formData.name ? "Machine name is required" : ""}
            sx={{ mb: 2 }}
            required
          />
          
          <TextField
            margin="dense"
            name="speed"
            label="Speed"
            type="number"
            fullWidth
            variant="outlined"
            value={formData.speed}
            onChange={handleInputChange}
            InputProps={{
              endAdornment: <InputAdornment position="end">RPM</InputAdornment>,
              startAdornment: (
                <InputAdornment position="start">
                  <SpeedIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={formData.status === 'active'}
                onChange={handleStatusChange}
                color="success"
              />
            }
            label={formData.status === 'active' ? "Active" : "Inactive"}
            sx={{ mb: 2 }}
          />
          
          {selectedMachine && (
            <Typography variant="caption" color="text.secondary">
              Machine ID: {selectedMachine.id} | Created: {new Date(selectedMachine.createDate).toLocaleString()}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={loading}
            color={selectedMachine ? "primary" : "success"}
          >
            {loading ? <CircularProgress size={24} /> : (selectedMachine ? 'Update Machine' : 'Add Machine')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={handleCloseDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Confirm Machine Deletion"}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete machine "{selectedMachine?.name}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={loading}>Cancel</Button>
          <Button 
            onClick={handleDeleteMachine} 
            variant="contained" 
            color="error"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Machines; 