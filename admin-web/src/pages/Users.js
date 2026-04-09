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
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Toolbar,
  Tooltip,
  alpha,
  CircularProgress,
  Alert,
  ToggleButtonGroup,
  ToggleButton
} from '@mui/material';
import { styled } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AddIcon from '@mui/icons-material/Add';
import { UserService, AuthService } from '../services';
import ScoreService from '../services/score.service';

// Sample user data
const generateUsers = () => {
  const roles = ['admin', 'user', 'supervisor'];
  const factories = ['Factory 1', 'Factory 2', 'Factory 3', 'Factory 4'];
  
  return Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    username: `user${i + 1}`,
    email: `user${i + 1}@example.com`,
    name: `User ${i + 1}`,
    role: roles[Math.floor(Math.random() * roles.length)],
    factory: factories[Math.floor(Math.random() * factories.length)],
    createdAt: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
  }));
};

// Get color for role chip
const getRoleColor = (role) => {
  switch (role) {
    case 'admin':
      return 'error';
    case 'supervisor':
      return 'warning';
    default:
      return 'default';
  }
};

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

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    name: '',
    surname: '',
    role: 'user',
    factoryId: '',
    password: ''
  });
  const [scoreTypes, setScoreTypes] = useState([]);
  const [scoreModalOpen, setScoreModalOpen] = useState(false);
  const [scoreModalUser, setScoreModalUser] = useState(null);
  const [selectedScoreType, setSelectedScoreType] = useState('');
  const [scoreDetail, setScoreDetail] = useState('');
  const [scoreModalLoading, setScoreModalLoading] = useState(false);
  const [scoreModalError, setScoreModalError] = useState('');
  const [scoreLogModalOpen, setScoreLogModalOpen] = useState(false);
  const [scoreLogUser, setScoreLogUser] = useState(null);
  const [scoreLogs, setScoreLogs] = useState([]);
  const [scoreLogsLoading, setScoreLogsLoading] = useState(false);
  const [scoreLogsError, setScoreLogsError] = useState('');

  // Kullanıcıların yüklendiği useEffect
  useEffect(() => {
    fetchUsers();
    fetchScoreTypes();
  }, []);

  // Tüm kullanıcıları çekme fonksiyonu 
  const fetchUsers = async (role = null) => {
    try {
      setLoading(true);
      setError(null);
      
      // Giriş yapmış kullanıcının factory ID'sine göre tüm kullanıcıları al
      const response = await UserService.getAllUsersByFactory(role);
      console.log('Fetched users:', response);
      setUsers(response);
      
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchScoreTypes = async () => {
    try {
      const res = await ScoreService.getScoreTypes();
      setScoreTypes(Array.isArray(res) ? res : (res?.data || []));
    } catch (err) {
      // Hata durumunda boş bırak
      setScoreTypes([]);
    }
  };

  // Rol filtresini değiştirme fonksiyonu
  const handleRoleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setRoleFilter(newFilter);
      if (newFilter === 'all') {
        fetchUsers(); // Tüm kullanıcıları getir
      } else {
        fetchUsers(newFilter); // Belirli roldeki kullanıcıları getir
      }
    }
  };

  // Handle search term change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  // Filter users based on search term
  const filteredUsers = users.filter((user) => {
    const textMatch = 
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role?.toLowerCase().includes(searchTerm.toLowerCase());
    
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
  const handleOpenDialog = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        username: user.username || '',
        email: user.email || '',
        name: user.name || '',
        surname: user.surname || '',
        role: user.role || 'user',
        factoryId: user.factoryId || '',
        // Password boş bırakılır çünkü güvenlik nedeniyle API'den dönmez
        password: ''
      });
    } else {
      // Yeni kullanıcı için mevcut kullanıcının factoryId'sini kullan
      const currentUser = AuthService.getCurrentUser();
      setSelectedUser(null);
      setFormData({
        username: '',
        email: '',
        name: '',
        surname: '',
        role: 'user',
        factoryId: currentUser?.factoryId || '',
        password: ''
      });
    }
    setOpenDialog(true);
  };

  // Handle dialog close
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
  };

  // Handle delete dialog open
  const handleOpenDeleteDialog = (user) => {
    setSelectedUser(user);
    setOpenDeleteDialog(true);
  };

  // Handle delete dialog close
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedUser(null);
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Form doğrulama
      if (!formData.username || !formData.name || !formData.surname || !formData.email || !formData.role) {
        setError('Lütfen tüm zorunlu alanları doldurun');
        setLoading(false);
        return;
      }
      
      // Yeni kullanıcı ekliyorsak şifre gerekli
      if (!selectedUser && !formData.password) {
        setError('Şifre alanı zorunludur');
        setLoading(false);
        return;
      }
      
      // Factory ID'yi mevcut kullanıcıdan al
      const currentUser = AuthService.getCurrentUser();
      if (!formData.factoryId && currentUser?.factoryId) {
        formData.factoryId = currentUser.factoryId;
      }
      
      if (selectedUser) {
        // Mevcut kullanıcıyı güncelle
        console.log(`Updating user with ID: ${selectedUser.id}`, formData);
        await UserService.updateUser(selectedUser.id, formData);
      } else {
        // Yeni kullanıcı ekle
        console.log('Creating new user:', formData);
        await UserService.register(
          formData.username,
          formData.name,
          formData.surname,
          formData.password,
          formData.role,
          formData.email,
          formData.factoryId
        );
      }
      
      // Kullanıcı listesini yeniden yükle - mevcut rol filtresini koruyarak
      if (roleFilter === 'all') {
        await fetchUsers();
      } else {
        await fetchUsers(roleFilter);
      }
      
      handleCloseDialog();
    } catch (err) {
      console.error(selectedUser ? 'Error updating user:' : 'Error adding user:', err);
      setError(typeof err === 'string' ? err : err.message || 'İşlem sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    // Ön kontrol - seçilen kullanıcı var mı?
    if (!selectedUser || !selectedUser.id) {
      setError('Cannot delete: No user selected or invalid user ID');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Silme işlemini başlat
      console.log(`Attempting to delete user with ID: ${selectedUser.id}`);
      
      // API isteğini gönder
      const result = await UserService.deleteUser(selectedUser.id);
      
      console.log(`User ${selectedUser.username} (ID: ${selectedUser.id}) deleted successfully:`, result);
      
      // Kullanıcı listesini yeniden yükle - mevcut rol filtresini koruyarak
      if (roleFilter === 'all') {
        await fetchUsers();
      } else {
        await fetchUsers(roleFilter);
      }
      
      // Silme diyaloğunu kapat
      handleCloseDeleteDialog();
      
    } catch (err) {
      console.error('Error deleting user:', err);
      
      // Hata mesajını göster
      let errorMessage;
      
      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err.message) {
        errorMessage = err.message;
      } else {
        errorMessage = 'Kullanıcı silme işlemi sırasında bir hata oluştu';
      }
      
      setError(errorMessage);
      
      // Diyaloğu açık tutuyoruz böylece kullanıcı hata mesajını görebilir
    } finally {
      setLoading(false);
    }
  };

  const openScoreModal = (user) => {
    setScoreModalUser(user);
    setSelectedScoreType('');
    setScoreDetail('');
    setScoreModalError('');
    setScoreModalOpen(true);
  };
  const closeScoreModal = () => {
    setScoreModalOpen(false);
    setScoreModalUser(null);
    setSelectedScoreType('');
    setScoreDetail('');
    setScoreModalError('');
  };
  const handleAssignScore = async () => {
    if (!selectedScoreType) {
      setScoreModalError('Lütfen bir puan tipi seçin.');
      return;
    }
    setScoreModalLoading(true);
    setScoreModalError('');
    try {
      await ScoreService.assignScore(scoreModalUser.id, parseInt(selectedScoreType, 10), scoreDetail);
      closeScoreModal();
      fetchUsers(roleFilter === 'all' ? null : roleFilter);
    } catch (err) {
      setScoreModalError(err?.response?.data?.error || err?.message || 'Puan eklenemedi.');
    }
    setScoreModalLoading(false);
  };

  const openScoreLogModal = async (user) => {
    setScoreLogUser(user);
    setScoreLogs([]);
    setScoreLogsError('');
    setScoreLogsLoading(true);
    setScoreLogModalOpen(true);
    try {
      const res = await ScoreService.getUserScoreLogs(user.id);
      setScoreLogs(Array.isArray(res) ? res : (res?.data || []));
    } catch (err) {
      setScoreLogsError(err?.response?.data?.error || err?.message || 'Loglar yüklenemedi.');
    }
    setScoreLogsLoading(false);
  };
  const closeScoreLogModal = () => {
    setScoreLogModalOpen(false);
    setScoreLogUser(null);
    setScoreLogs([]);
    setScoreLogsError('');
  };

  return (
    <Box sx={{ flexGrow: 1, py: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom color="text.primary">
        User Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ width: '100%', mb: 2 }}>
        <Toolbar sx={{ pl: { sm: 2 }, pr: { xs: 1, sm: 1 }, flexWrap: 'wrap' }}>
          <Search>
            <SearchIconWrapper>
              <SearchIcon />
            </SearchIconWrapper>
            <StyledInputBase
              placeholder="Search users..."
              value={searchTerm}
              onChange={handleSearchChange}
              variant="standard"
              fullWidth
            />
          </Search>
          
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', my: 1 }}>
            <ToggleButtonGroup
              value={roleFilter}
              exclusive
              onChange={handleRoleFilterChange}
              aria-label="role filter"
              size="small"
            >
              <ToggleButton value="all" aria-label="all users">
                All Users
              </ToggleButton>
              <ToggleButton value="admin" aria-label="admin users">
                Admins
              </ToggleButton>
              <ToggleButton value="user" aria-label="regular users">
                Users
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          
          <Box>
            <Tooltip title="Add User">
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={() => handleOpenDialog()}
                sx={{ borderRadius: 2 }}
              >
                Add User
              </Button>
            </Tooltip>
          </Box>
        </Toolbar>

        {loading && users.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table sx={{ minWidth: 650 }} aria-label="users table">
                <TableHead>
                  <TableRow>
                    <TableCell>Username</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Score</TableCell>
                    <TableCell>Created At</TableCell>
                    <TableCell>Puan Ekle</TableCell>
                    <TableCell>Skor Geçmişi</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((user) => (
                        <TableRow
                          key={user.id}
                          sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                        >
                          <TableCell component="th" scope="row">
                            {user.username}
                          </TableCell>
                          <TableCell>{user.name} {user.surname}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Chip
                              label={user.role}
                              color={getRoleColor(user.role)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell
                            style={{ cursor: 'pointer', fontWeight: 600, color: '#6E62E5' }}
                            onClick={() => openScoreLogModal(user)}
                            title="Skor geçmişini gör"
                          >
                            {user.overallScore ?? 0}
                          </TableCell>
                          <TableCell>
                            {new Date(user.createDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Puan Ekle">
                              <IconButton onClick={() => openScoreModal(user)} color="success">
                                <AddIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Skor Geçmişi">
                              <IconButton
                                onClick={() => openScoreLogModal(user)}
                                color="info"
                              >
                                <SearchIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Edit">
                              <IconButton
                                aria-label="edit"
                                onClick={() => handleOpenDialog(user)}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                aria-label="delete"
                                onClick={() => handleOpenDeleteDialog(user)}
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
                      <TableCell colSpan={8} align="center">
                        {loading ? 'Loading users...' : 'No users found'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredUsers.length}
              rowsPerPage={rowsPerPage}
              page={filteredUsers.length <= page * rowsPerPage && page > 0 ? 0 : page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedUser ? `Edit User: ${selectedUser.username}` : 'Add New User'}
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
            name="username"
            label="Username"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.username}
            onChange={handleInputChange}
            error={!formData.username}
            helperText={!formData.username ? "Username is required" : ""}
            sx={{ mb: 2 }}
            required
          />
          <TextField
            margin="dense"
            name="name"
            label="First Name"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.name}
            onChange={handleInputChange}
            error={!formData.name}
            helperText={!formData.name ? "First name is required" : ""}
            sx={{ mb: 2 }}
            required
          />
          <TextField
            margin="dense"
            name="surname"
            label="Last Name"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.surname}
            onChange={handleInputChange}
            error={!formData.surname}
            helperText={!formData.surname ? "Last name is required" : ""}
            sx={{ mb: 2 }}
            required
          />
          <TextField
            margin="dense"
            name="email"
            label="Email Address"
            type="email"
            fullWidth
            variant="outlined"
            value={formData.email}
            onChange={handleInputChange}
            error={!formData.email}
            helperText={!formData.email ? "Email is required" : ""}
            sx={{ mb: 2 }}
            required
          />
          {!selectedUser && (
            <TextField
              margin="dense"
              name="password"
              label="Password"
              type="password"
              fullWidth
              variant="outlined"
              value={formData.password}
              onChange={handleInputChange}
              error={!formData.password}
              helperText={!formData.password ? "Password is required for new users" : ""}
              sx={{ mb: 2 }}
              required
            />
          )}
          <FormControl fullWidth sx={{ mb: 2 }} error={!formData.role} required>
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              labelId="role-label"
              name="role"
              value={formData.role}
              label="Role"
              onChange={handleInputChange}
            >
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="supervisor">Supervisor</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
            {!formData.role && <FormHelperText>Role is required</FormHelperText>}
          </FormControl>
          
          {selectedUser && (
            <Typography variant="caption" color="text.secondary">
              User ID: {selectedUser.id} | Created: {new Date(selectedUser.createDate).toLocaleString()}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={loading}
            color={selectedUser ? "primary" : "success"}
          >
            {loading ? <CircularProgress size={24} /> : (selectedUser ? 'Update User' : 'Add User')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={loading ? undefined : handleCloseDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        maxWidth="sm"
      >
        <DialogTitle id="alert-dialog-title" sx={{ display: 'flex', alignItems: 'center' }}>
          <DeleteIcon sx={{ color: 'error.main', mr: 1 }} />
          {loading ? "Deleting User..." : "Confirm User Deletion"}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <DialogContentText id="alert-dialog-description">
            {!error && (
              <>
                Are you sure you want to delete user <b>{selectedUser?.username}</b>?
                <br />
                {selectedUser && (
                  <Box component="span" sx={{ mt: 1, fontSize: '0.9rem', display: 'block', color: 'text.secondary' }}>
                    ID: {selectedUser.id} | Name: {selectedUser.name} {selectedUser.surname} | Role: {selectedUser.role}
                  </Box>
                )}
                <Box component="span" sx={{ mt: 1, fontSize: '0.9rem', display: 'block', color: 'error.main' }}>
                  This action cannot be undone.
                </Box>
              </>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteUser} 
            variant="contained" 
            color="error"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            {loading ? 'Deleting...' : 'Delete User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Score Assign Modal */}
      <Dialog open={scoreModalOpen} onClose={closeScoreModal} maxWidth="xs" fullWidth>
        <DialogTitle>Puan Ekle</DialogTitle>
        <DialogContent>
          {scoreModalError && <Alert severity="error" sx={{ mb: 2 }}>{scoreModalError}</Alert>}
          <FormControl fullWidth sx={{ mb: 2 }} required>
            <InputLabel id="score-type-label">Puan Tipi</InputLabel>
            <Select
              labelId="score-type-label"
              value={selectedScoreType}
              label="Puan Tipi"
              onChange={e => setSelectedScoreType(e.target.value)}
            >
              {scoreTypes.map((type) => (
                <MenuItem key={type.id} value={type.id}>{type.name} ({type.scores > 0 ? '+' : ''}{type.scores})</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Açıklama (isteğe bağlı)"
            value={scoreDetail}
            onChange={e => setScoreDetail(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeScoreModal}>İptal</Button>
          <Button variant="contained" onClick={handleAssignScore} disabled={scoreModalLoading} color="success">
            {scoreModalLoading ? <CircularProgress size={20} /> : 'Ekle'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Score Log Modal */}
      <Dialog open={scoreLogModalOpen} onClose={closeScoreLogModal} maxWidth="sm" fullWidth>
        <DialogTitle>{scoreLogUser ? `${scoreLogUser.name} ${scoreLogUser.surname} - Skor Geçmişi` : 'Skor Geçmişi'}</DialogTitle>
        <DialogContent>
          {scoreLogsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}><CircularProgress /></Box>
          ) : scoreLogsError ? (
            <Alert severity="error">{scoreLogsError}</Alert>
          ) : scoreLogs.length === 0 ? (
            <Alert severity="info">Hiç skor kaydı yok.</Alert>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Puan Tipi</TableCell>
                    <TableCell>Puan</TableCell>
                    <TableCell>Açıklama</TableCell>
                    <TableCell>Tarih</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {scoreLogs.map((log, idx) => (
                    <TableRow key={log.id || idx}>
                      <TableCell>
                        {log.scoreType?.name || log.scoreTypeName || log.typeName || (scoreTypes?.find(st => st.id === log.scoreTypeId)?.name) || '-'}
                      </TableCell>
                      <TableCell>
                        {typeof log.scoreType?.scores === 'number'
                          ? (log.scoreType.scores > 0 ? '+' : '') + log.scoreType.scores
                          : (typeof log.scores === 'number' ? (log.scores > 0 ? '+' : '') + log.scores : '-')}
                      </TableCell>
                      <TableCell>{log.detail && log.detail.trim() !== '' ? log.detail : 'Açıklama yok'}</TableCell>
                      <TableCell>{log.date ? new Date(log.date).toLocaleString() : (log.createDate ? new Date(log.createDate).toLocaleString() : 'Tarih yok')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeScoreLogModal}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users; 