import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Snackbar,
  Alert,
  InputAdornment,
  Card,
  CardContent,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { SurveyService } from '../services';

const Surveys = () => {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState([]);
  const [filteredSurveys, setFilteredSurveys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Anketleri yükle
  const loadSurveys = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await SurveyService.getAllSurveys();
      
      // Gelen verinin yapısını kontrol et
      console.log('Received surveys data:', data);
      
      // Eğer data bir dizi değilse ve data.data varsa, data.data'yı kullan
      let surveysArray = [];
      if (Array.isArray(data)) {
        surveysArray = data;
      } else if (data && data.data && Array.isArray(data.data)) {
        surveysArray = data.data;
      } else {
        console.warn('Unexpected data format:', data);
        surveysArray = []; // Eğer veri beklenen formatta değilse, boş dizi kullan
      }
      
      setSurveys(surveysArray);
      setFilteredSurveys(surveysArray);
      console.log('Surveys loaded successfully', surveysArray);
    } catch (err) {
      console.error('Error loading surveys:', err);
      setError(typeof err === 'string' ? err : 'Anketler yüklenirken bir hata oluştu');
      // Hata durumunda boş dizi ile başlat
      setSurveys([]);
      setFilteredSurveys([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurveys();
  }, []);

  // Arama filtreleme
  useEffect(() => {
    // Önce surveys'in bir dizi olup olmadığını kontrol et
    if (!Array.isArray(surveys)) {
      console.warn('surveys is not an array:', surveys);
      setFilteredSurveys([]);
      return;
    }
    
    if (searchTerm.trim() === '') {
      setFilteredSurveys(surveys);
    } else {
      // surveys'in dizi olduğundan emin olduk, güvenli bir şekilde filter uygulayabiliriz
      const filtered = surveys.filter(
        (survey) =>
          survey && survey.title && survey.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSurveys(filtered);
    }
  }, [searchTerm, surveys]);

  // Form değişikliklerini işle
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Validasyon hatalarını temizle
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: '',
      });
    }
  };

  // Form validasyonu
  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Anket başlığı gereklidir';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Anket oluştur/güncelle
  const handleSaveSurvey = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');
    try {
      if (selectedSurvey) {
        // Mevcut anketi güncelle - sadece başlık güncelleniyorsa updateSurveyTitle kullan
        console.log('Updating survey with ID:', selectedSurvey.id);
        console.log('Using title-specific endpoint with new title:', formData.title);
        
        // Sadece title güncellemesi için özel endpoint kullan
        await SurveyService.updateSurveyTitle(selectedSurvey.id, formData.title);
        setSuccessMessage('Anket başlığı başarıyla güncellendi');
      } else {
        // Yeni anket oluştur
        await SurveyService.createSurvey(formData);
        setSuccessMessage('Anket başarıyla oluşturuldu');
      }
      
      setFormDialogOpen(false);
      loadSurveys();
    } catch (err) {
      console.error('Error saving survey:', err);
      setError(typeof err === 'string' ? err : 'Anket kaydedilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Anket silme
  const handleDeleteSurvey = async () => {
    if (!selectedSurvey || !selectedSurvey.id) {
      setError('Silmek için geçerli bir anket seçilmedi');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      console.log(`Attempting to delete survey with ID: ${selectedSurvey.id}`);
      await SurveyService.deleteSurvey(selectedSurvey.id);
      
      console.log('Survey deleted successfully');
      setSuccessMessage('Anket başarıyla silindi');
      setDeleteDialogOpen(false);
      loadSurveys();
    } catch (err) {
      console.error('Error deleting survey:', err);
      setError(typeof err === 'string' ? err : 'Anket silinirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Anket düzenleme formunu aç
  const handleEditSurvey = (survey) => {
    setSelectedSurvey(survey);
    setFormData({
      title: survey.title,
    });
    setFormTitle('Anketi Düzenle');
    setFormDialogOpen(true);
  };

  // Yeni anket formunu aç
  const handleAddSurvey = () => {
    setSelectedSurvey(null);
    setFormData({
      title: '',
    });
    setFormErrors({});
    setFormTitle('Yeni Anket Oluştur');
    setFormDialogOpen(true);
  };

  // Anketi görüntüle
  const handleViewSurvey = (survey) => {
    navigate(`/surveys/${survey.id}`);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Anketler
        </Typography>
        <Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleAddSurvey}
          >
            Yeni Anket
          </Button>
        </Box>
      </Box>

      {/* Arama ve filtreler */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Anket ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Hata mesajı */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Yükleniyor göstergesi */}
      {loading && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      )}

      {/* Anket listesi */}
      {!loading && (!Array.isArray(filteredSurveys) || filteredSurveys.length === 0) ? (
        <Card sx={{ mb: 3, p: 2, backgroundColor: '#f5f5f5' }}>
          <CardContent>
            <Typography variant="body1" align="center">
              Hiç anket bulunamadı. Yeni bir anket oluşturmak için "Yeni Anket" butonuna tıklayın.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Başlık</TableCell>
                <TableCell>Oluşturulma Tarihi</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.isArray(filteredSurveys) ? filteredSurveys.map((survey) => (
                <TableRow key={survey.id} hover>
                  <TableCell>{survey.title}</TableCell>
                  <TableCell>{new Date(survey.createDate).toLocaleString('tr-TR')}</TableCell>
                  <TableCell align="center">
                    <IconButton 
                      color="primary" 
                      onClick={() => handleViewSurvey(survey)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton 
                      color="primary" 
                      onClick={() => handleEditSurvey(survey)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      color="error" 
                      onClick={() => {
                        setSelectedSurvey(survey);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Anket verisi yüklenemedi. Lütfen sayfayı yenileyin.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Anket oluşturma/düzenleme dialog */}
      <Dialog open={formDialogOpen} onClose={() => setFormDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{formTitle}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="title"
            label="Anket Başlığı"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.title}
            onChange={handleFormChange}
            error={!!formErrors.title}
            helperText={formErrors.title}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormDialogOpen(false)} color="primary">
            İptal
          </Button>
          <Button onClick={handleSaveSurvey} color="primary" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Silme onay dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Anketi Sil</DialogTitle>
        <DialogContent>
          <DialogContentText>
            "{selectedSurvey?.title}" anketini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </DialogContentText>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="primary">
            İptal
          </Button>
          <Button onClick={handleDeleteSurvey} color="error" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Sil'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Başarı mesajı */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSuccessMessage('')} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Surveys; 