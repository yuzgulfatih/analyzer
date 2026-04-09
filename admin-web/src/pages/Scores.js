import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Modal, TextField, IconButton, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ScoreService from '../services/score.service';
import AuthService from '../services/auth.service';

const Scores = () => {
  const [scoreTypes, setScoreTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedScore, setSelectedScore] = useState(null);
  const [name, setName] = useState('');
  const [scores, setScores] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const factoryId = AuthService.getCurrentUser()?.factoryId;

  const fetchScoreTypes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ScoreService.getScoreTypes(factoryId);
      setScoreTypes(Array.isArray(res) ? res : (res?.data || []));
    } catch (err) {
      setError('Score tipleri yüklenemedi.');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (factoryId) fetchScoreTypes();
  }, [factoryId]);

  const openAddModal = () => {
    setEditMode(false);
    setSelectedScore(null);
    setName('');
    setScores('');
    setModalError('');
    setModalOpen(true);
  };
  const openEditModal = (score) => {
    setEditMode(true);
    setSelectedScore(score);
    setName(score.name);
    setScores(score.scores.toString());
    setModalError('');
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setModalError('');
  };
  const handleSave = async () => {
    if (!name.trim() || !scores.trim()) {
      setModalError('İsim ve puan zorunludur.');
      return;
    }
    setModalLoading(true);
    setModalError('');
    try {
      if (editMode && selectedScore) {
        await ScoreService.updateScoreType(selectedScore, name, scores);
      } else {
        await ScoreService.addScoreType(factoryId, name, scores);
      }
      closeModal();
      fetchScoreTypes();
    } catch (err) {
      setModalError('İşlem başarısız.');
    }
    setModalLoading(false);
  };
  const openDeleteDialog = (score) => {
    setDeleteTarget(score);
    setDeleteDialogOpen(true);
    setDeleteError('');
  };
  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeleteTarget(null);
    setDeleteError('');
  };
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await ScoreService.deleteScoreType(deleteTarget.id);
      closeDeleteDialog();
      fetchScoreTypes();
    } catch (err) {
      setDeleteError('Silme işlemi başarısız.');
    }
    setDeleteLoading(false);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <EmojiEventsIcon sx={{ fontSize: 36, color: 'gold', mr: 1 }} />
        <Typography variant="h4" fontWeight="bold">Scores</Typography>
      </Box>
      <Button variant="contained" color="primary" onClick={openAddModal} sx={{ mb: 2 }}>Yeni Score Ekle</Button>
      {loading ? <CircularProgress /> : error ? <Alert severity="error">{error}</Alert> : (
        <Card>
          <CardContent>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>İsim</TableCell>
                    <TableCell>Puan</TableCell>
                    <TableCell align="right">İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {scoreTypes.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.scores}</TableCell>
                      <TableCell align="right">
                        <IconButton onClick={() => openEditModal(row)}><EditIcon /></IconButton>
                        <IconButton color="error" onClick={() => openDeleteDialog(row)}><DeleteIcon /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={closeModal}>
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', bgcolor: 'background.paper', p: 4, borderRadius: 2, minWidth: 350 }}>
          <Typography variant="h6" mb={2}>{editMode ? 'Score Tipini Düzenle' : 'Yeni Score Tipi Ekle'}</Typography>
          {modalError && <Alert severity="error" sx={{ mb: 2 }}>{modalError}</Alert>}
          <TextField label="İsim" value={name} onChange={e => setName(e.target.value)} fullWidth sx={{ mb: 2 }} />
          <TextField label="Puan" value={scores} onChange={e => setScores(e.target.value)} type="number" fullWidth sx={{ mb: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button onClick={closeModal}>İptal</Button>
            <Button variant="contained" onClick={handleSave} disabled={modalLoading}>{modalLoading ? <CircularProgress size={20} /> : 'Kaydet'}</Button>
          </Box>
        </Box>
      </Modal>
      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
        <DialogTitle>Score Tipini Sil</DialogTitle>
        <DialogContent>
          {deleteError && <Alert severity="error" sx={{ mb: 2 }}>{deleteError}</Alert>}
          <Typography>Bu score tipini silmek istediğinize emin misiniz?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>İptal</Button>
          <Button color="error" variant="contained" onClick={handleDelete} disabled={deleteLoading}>{deleteLoading ? <CircularProgress size={20} /> : 'Sil'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Scores; 