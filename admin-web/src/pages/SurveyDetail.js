import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Snackbar,
  Alert,
  TextField,
  Typography,
  Checkbox,
  List,
  ListItem,
  InputAdornment,
  Chip,
  Collapse
} from '@mui/material';
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  AddCircle as AddCircleIcon,
} from '@mui/icons-material';
import { SurveyService } from '../services';
import { useSnackbar } from 'notistack';

const questionTypes = [
  { value: 'text', label: 'Metin' },
  { value: 'multiple_choice', label: 'Çoktan Seçmeli' },
  { value: 'dropdown', label: 'Açılır Liste' },
  { value: 'rating', label: 'Derecelendirme' },
  { value: 'datetime', label: 'Tarih' },
  { value: 'numeric', label: 'Sayısal' },
];

// Tarih geçerliliğini kontrol eden yardımcı fonksiyon
const isValidDate = (dateObj) => {
  if (!dateObj) return false;
  
  try {
    // String ise Date objesine dönüştür
    const date = typeof dateObj === 'string' ? new Date(dateObj) : dateObj;
    
    // Geçerli bir tarih nesnesi mi kontrol et (getTime() NaN değilse geçerli bir tarihtir)
    return date instanceof Date && !isNaN(date.getTime());
  } catch (error) {
    console.error('Date validation error:', error);
    return false;
  }
};

// Tarih gösterimi için güvenli formatlama fonksiyonu
const safeFormatDate = (dateString) => {
  try {
    if (!dateString) return new Date().toLocaleString('tr-TR');
    
    const date = new Date(dateString);
    
    // Geçerli bir tarih mi kontrol et
    if (isNaN(date.getTime())) {
      return new Date().toLocaleString('tr-TR');
    }
    
    // Türkçe tarih formatında göster
    return date.toLocaleString('tr-TR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Date formatting error:', error);
    return new Date().toLocaleString('tr-TR');
  }
};

// Saat formatını HH:MM olarak döndüren yardımcı fonksiyon
const formatTimeFromDate = (date) => {
  try {
    if (!date || !(date instanceof Date) || isNaN(date)) {
      return '00:00'; // Geçersiz tarih durumunda varsayılan değer
    }
    
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error('Time formatting error:', error);
    return '00:00';
  }
};

const SurveyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [titleInput, setTitleInput] = useState(''); // Başlık değerini izlemek için
  
  // Soru formları
  const [questionDialogOpen, setQuestionDialogOpen] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(-1);
  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    type: 'text',
    required: true,
    options: [],
    defaultAnswer: null
  });
  const [newOption, setNewOption] = useState('');
  const [optionErrors, setOptionErrors] = useState([]);
  const [questionError, setQuestionError] = useState('');
  
  // Sub option dialog state'leri
  const [subOptionDialogOpen, setSubOptionDialogOpen] = useState(false);
  const [currentParentIndex, setCurrentParentIndex] = useState(-1);
  const [newSubOptions, setNewSubOptions] = useState(['']);
  const [subOptionErrors, setSubOptionErrors] = useState([]);
  
  // Soru silme
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingQuestionIndex, setDeletingQuestionIndex] = useState(-1);

  // Anketi yükle
  useEffect(() => {
    const loadSurvey = async () => {
      if (!id) return;
      
      setLoading(true);
      setError('');
      
      try {
        console.log(`Loading survey with ID: ${id}`);
        const data = await SurveyService.getSurveyById(id);
        
        console.log('Survey data loaded:', data);
        
        if (!data) {
          throw new Error('Anket verileri alınamadı');
        }
        
        // Basit doğrulama - questions alanı yoksa veya dizi değilse, boş dizi ata
        if (!data.questions || !Array.isArray(data.questions)) {
          console.warn('Survey questions is not an array, setting empty array');
          data.questions = [];
        }
        
        setSurvey(data);
        setTitleInput(data.title || '');
      } catch (err) {
        console.error('ASLAN Error loading survey:', err);
        setError(typeof err === 'string' ? err : 'Anket yüklenirken bir hata oluştu');
      } finally {
        setLoading(false);
      }
    };
    
    loadSurvey();
  }, [id]);

  // Survey state'i değiştiğinde titleInput'u güncelle
  useEffect(() => {
    if (survey?.title) {
      setTitleInput(survey.title);
    }
  }, [survey?.title]);

  // QuestionForm options'ını debug için izle
  useEffect(() => {
    console.log('QuestionForm options changed:', questionForm.options);
    console.log('QuestionForm options detailed:', JSON.stringify(questionForm.options, null, 2));
  }, [questionForm.options]);

  // Anketi kaydet
  const handleSaveSurvey = async () => {
    setLoading(true);
    setError('');
    
    try {
      await SurveyService.updateSurvey(id, survey);
      setSuccessMessage('Anket başarıyla kaydedildi');
      console.log('Survey saved successfully');
    } catch (err) {
      console.error('Error saving survey:', err);
      setError(typeof err === 'string' ? err : 'Anket kaydedilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Sadece anket başlığını güncelle - özel title endpoint'ini kullanarak
  const handleUpdateSurveyTitle = async (newTitle) => {
    if (!id) {
      console.error('Survey ID is missing');
      return;
    }

    // Başlık aynıysa güncelleme yapma
    if (survey?.title === newTitle) {
      return;
    }

    // Boş başlık kontrolü
    if (!newTitle.trim()) {
      enqueueSnackbar('Başlık boş olamaz', { variant: 'error' });
      setTitleInput(survey.title); // Orijinal başlığa geri dön
      return;
    }

    try {
      console.log(`Attempting to update survey title to: "${newTitle}"`);
      console.log(`Survey ID: ${id}`);
      
      setTitleUpdateLoading(true);
      const updatedSurvey = await SurveyService.updateSurveyTitle(id, newTitle);
      
      console.log('Update successful, response:', updatedSurvey);
      setSurvey((prev) => ({ ...prev, title: updatedSurvey.title }));
      enqueueSnackbar('Anket başlığı güncellendi', { variant: 'success' });
    } catch (error) {
      console.error('Failed to update survey title:', error);
      setTitleInput(survey.title); // Hata durumunda orijinal başlığa geri dön
      enqueueSnackbar('Başlık güncellenirken bir hata oluştu', { variant: 'error' });
    } finally {
      setTitleUpdateLoading(false);
    }
  };

  // Başlık değişikliklerini izle
  const handleTitleChange = (e) => {
    setTitleInput(e.target.value);
  };

  // Başlık alanından çıkıldığında güncelleme yap
  const handleTitleBlur = () => {
    handleUpdateSurveyTitle(titleInput);
  };

  // Soru formunu sıfırla
  const resetQuestionForm = () => {
    setQuestionForm({
      questionText: '',
      type: 'text',
      required: true,
      options: [],
      defaultAnswer: null
    });
    setNewOption('');
    setOptionErrors([]);
    setQuestionError('');
  };

  // Soru ekle/düzenle dialogunu aç
  const handleOpenQuestionDialog = (index = -1) => {
    if (index >= 0 && survey?.questions[index]) {
      // Mevcut soruyu düzenle
      const question = survey.questions[index];
      console.log('Editing question:', question);
      console.log('Question type:', question.type);
      console.log('Question defaultAnswer:', question.defaultAnswer);
      console.log('Raw options data:', question.options);
      
      // Daha detaylı debug bilgisi
      if (question.options) {
        console.log('Options type:', typeof question.options);
        console.log('Is array:', Array.isArray(question.options));
        console.log('Options length:', question.options.length);
        
        if (Array.isArray(question.options) && question.options.length > 0) {
          console.log('First option:', question.options[0]);
          console.log('First option type:', typeof question.options[0]);
        }
      } else {
        console.log('Options is undefined or null');
      }
      
      // Seçenekleri kontrol et ve düzgün formatta getir
      let options = [];
      
      if (question.options && Array.isArray(question.options)) {
        // Backend'ten gelen formatı frontend formatına çevir
        const parentOptions = question.options.filter(opt => !opt.parentId);
        
        options = parentOptions.map(parentOpt => {
          if (typeof parentOpt === 'string') {
            return parentOpt;
          } else if (parentOpt && typeof parentOpt === 'object') {
            // Child options'ları bul
            const childOptions = question.options.filter(childOpt => 
              childOpt.parentId === parentOpt.id
            );
            
            if (childOptions.length > 0) {
              // Parent-child formatında döndür
              return {
                optionText: parentOpt.optionText,
                children: childOptions.map(child => child.optionText)
              };
            } else {
              // Sadece parent option
              return parentOpt.optionText;
            }
          } else {
            console.warn('Unknown option format:', parentOpt);
            return String(parentOpt);
          }
        });
      } else if (question.type === 'multiple_choice') {
        console.warn('Question is multiple_choice but has no options array');
      }
      
      console.log('Extracted options for form with parent-child support:', options);
      
      setQuestionForm({
        questionText: question.questionText || '',
        type: question.type || 'text',
        required: question.required !== false,
        options: options,
        defaultAnswer: question.defaultAnswer || null
      });
      
      console.log('Question form initialized with:', {
        questionText: question.questionText,
        type: question.type,
        options: options,
        defaultAnswer: question.defaultAnswer
      });
      
      setEditingQuestionIndex(index);
    } else {
      // Yeni soru ekle
      resetQuestionForm();
      setEditingQuestionIndex(-1);
    }
    
    setQuestionDialogOpen(true);
  };

  // Soru diyaloğunu kapat
  const handleCloseQuestionDialog = () => {
    setQuestionDialogOpen(false);
  };

  // Soru formunda değişiklik
  const handleQuestionFormChange = (e) => {
    const { name, value, checked } = e.target;
    
    if (name === 'type') {
      console.log('Question type changed to:', value);
      
      if (value === 'text' || value === 'rating' || value === 'datetime') {
        // Seçenek gerektirmeyen türler için seçenekleri temizle
        setQuestionForm({
          ...questionForm,
          type: value,
          options: [],
        });
      } else if (value === 'multiple_choice' || value === 'dropdown') {
        // Seçenek gerektiren türler için
        setQuestionForm({
          ...questionForm,
          type: value,
          options: questionForm.options && questionForm.options.length > 0 
            ? questionForm.options  // Mevcut seçenekleri koru
            : [],                   // Boş dizi oluştur
        });
      } else {
        // Diğer değişiklikler için normal güncelleme
        setQuestionForm({
          ...questionForm,
          [name]: value,
        });
      }
    } else {
      // Diğer form alanları için normal güncelleme
      setQuestionForm({
        ...questionForm,
        [name]: name === 'required' ? checked : value,
      });
    }
    
    // Hata mesajını temizle
    setQuestionError('');
  };

  // Seçenek ekle
  const handleAddOption = () => {
    if (!newOption.trim()) {
      setOptionErrors([...optionErrors, 'Seçenek boş olamaz']);
      return;
    }
    
    // Tekrarlanan seçenek kontrolü
    const existingOptionTexts = questionForm.options.map(opt => 
      typeof opt === 'string' ? opt : opt.optionText
    );
    
    if (existingOptionTexts.includes(newOption.trim())) {
      setOptionErrors([...optionErrors, 'Bu seçenek zaten eklenmiş']);
      return;
    }
    
    console.log('Adding option:', newOption.trim());
    console.log('Current options:', questionForm.options);
    
    // Yeni seçenek ekle - basit string olarak
    const updatedOptions = [...questionForm.options, newOption.trim()];
    
    setQuestionForm({
      ...questionForm,
      options: updatedOptions,
    });
    
    console.log('Updated options:', updatedOptions);
    
    // Input'u temizle ve hata mesajlarını kaldır
    setNewOption('');
    setOptionErrors([]);
  };

  // Seçenek sil
  const handleRemoveOption = (index) => {
    if (index < 0 || index >= questionForm.options.length) {
      console.error('Invalid option index to remove:', index);
      return;
    }
    
    console.log('Removing option at index:', index);
    console.log('Current options:', questionForm.options);
    
    const newOptions = [...questionForm.options];
    newOptions.splice(index, 1);
    
    console.log('Updated options after removal:', newOptions);
    
    setQuestionForm({
      ...questionForm,
      options: newOptions,
    });
    
    // Eğer çok az seçenek kaldıysa uyarı göster
    if (newOptions.length < 2 && (questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown')) {
      setOptionErrors(['Çoktan seçmeli sorular için en az 2 seçenek gereklidir']);
    }
  };

  // Sub option dialog'u aç
  const handleOpenSubOptionDialog = (parentIndex) => {
    console.log('🔵 Opening sub option dialog for parent index:', parentIndex);
    console.log('🔵 Parent option text:', getOptionText(questionForm.options[parentIndex]));
    
    const parentOption = questionForm.options[parentIndex];
    
    // Mevcut children'ları yükle
    let existingChildren = [];
    if (hasChildren(parentOption)) {
      existingChildren = [...parentOption.children];
    }
    
    // Eğer children yoksa en az bir boş alan ekle
    if (existingChildren.length === 0) {
      existingChildren = [''];
    }
    
    console.log('🔵 Existing children:', existingChildren);
    
    setCurrentParentIndex(parentIndex);
    setNewSubOptions(existingChildren);
    setSubOptionErrors([]);
    setSubOptionDialogOpen(true);
    console.log('🔵 Sub option dialog state set to open');
  };

  // Sub option dialog'u kapat
  const handleCloseSubOptionDialog = () => {
    setSubOptionDialogOpen(false);
    setCurrentParentIndex(-1);
    setNewSubOptions(['']);
    setSubOptionErrors([]);
  };

  // Sub option ekle/çıkar
  const handleAddSubOptionField = () => {
    setNewSubOptions([...newSubOptions, '']);
  };

  const handleRemoveSubOptionField = (index) => {
    if (newSubOptions.length > 1) {
      const updated = [...newSubOptions];
      updated.splice(index, 1);
      setNewSubOptions(updated);
    }
  };

  const handleSubOptionChange = (index, value) => {
    const updated = [...newSubOptions];
    updated[index] = value;
    setNewSubOptions(updated);
  };

  // Sub option'ları kaydet
  const handleSaveSubOptions = () => {
    const validSubOptions = newSubOptions.filter(sub => sub.trim());
    
    console.log('Saving sub options:', validSubOptions);
    console.log('Current parent index:', currentParentIndex);
    console.log('Current question form options before update:', questionForm.options);
    
    if (validSubOptions.length === 0) {
      setSubOptionErrors(['En az bir alt seçenek girmelisiniz']);
      return;
    }

    // Mevcut option'ı parent-child formatına çevir
    const updatedOptions = [...questionForm.options];
    const parentOptionText = typeof updatedOptions[currentParentIndex] === 'string' 
      ? updatedOptions[currentParentIndex] 
      : updatedOptions[currentParentIndex].optionText;

    console.log('Parent option text:', parentOptionText);

    updatedOptions[currentParentIndex] = {
      optionText: parentOptionText,
      children: validSubOptions
    };

    console.log('Updated options after adding sub options:', updatedOptions);

    setQuestionForm({
      ...questionForm,
      options: updatedOptions,
    });

    handleCloseSubOptionDialog();
  };

  // Option'ın string mi object mi kontrol et
  const getOptionText = (option) => {
    return typeof option === 'string' ? option : option.optionText;
  };

  // Option'ın children'ı var mı kontrol et
  const hasChildren = (option) => {
    return typeof option === 'object' && option.children && option.children.length > 0;
  };

  // Child option'ı sil
  const handleRemoveChildOption = (parentIndex, childIndex) => {
    console.log('Removing child option:', parentIndex, childIndex);
    
    const updatedOptions = [...questionForm.options];
    const parentOption = updatedOptions[parentIndex];
    
    if (hasChildren(parentOption)) {
      const newChildren = [...parentOption.children];
      newChildren.splice(childIndex, 1);
      
      if (newChildren.length === 0) {
        // Eğer hiç child kalmadıysa, parent'ı basit string'e çevir
        updatedOptions[parentIndex] = parentOption.optionText;
      } else {
        // Children listesini güncelle
        updatedOptions[parentIndex] = {
          ...parentOption,
          children: newChildren
        };
      }
      
      setQuestionForm({
        ...questionForm,
        options: updatedOptions,
      });
      
      console.log('Updated options after child removal:', updatedOptions);
    }
  };

  // Soru kaydet
  const handleSaveQuestion = async () => {
    // Validasyon
    if (!questionForm.questionText.trim()) {
      setQuestionError('Soru metni gereklidir');
      return;
    }
    
    if ((questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') && questionForm.options.length < 2) {
      setQuestionError('En az 2 seçenek eklemelisiniz');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      let updatedQuestions = [...(survey?.questions || [])];
      
      if (editingQuestionIndex >= 0) {
        // Mevcut soruyu güncelle
        const existingQuestion = updatedQuestions[editingQuestionIndex];
        const questionId = existingQuestion.id;
        
        if (!questionId) {
          console.error('Cannot update question without ID');
          setError('Bu soru güncellenemez çünkü ID bilgisi eksik');
          setLoading(false);
          return;
        }
        
        // Default değeri hazırla
        let defaultAnswer = null;
        if (questionForm.type === 'datetime' && questionForm.defaultAnswer) {
          try {
            // Tarih için ISO string formatını kullan
            const dateValue = new Date(questionForm.defaultAnswer);
            if (!isNaN(dateValue.getTime())) {
              defaultAnswer = dateValue.toISOString();
              console.log('Using datetime default value:', defaultAnswer);
            } else {
              console.warn('Invalid datetime, using current time');
              defaultAnswer = new Date().toISOString();
            }
          } catch (error) {
            console.error('Error processing date:', error);
            defaultAnswer = new Date().toISOString();
          }
        } else if (questionForm.type === 'rating' && questionForm.defaultAnswer) {
          // Rating için string olarak değeri kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using rating default value:', defaultAnswer);
        } else if ((questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') && questionForm.defaultAnswer) {
          // Multiple choice ve dropdown için seçilen değeri kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using choice default value:', defaultAnswer);
        } else if (questionForm.type === 'numeric' && questionForm.defaultAnswer !== null && questionForm.defaultAnswer !== undefined && questionForm.defaultAnswer !== '') {
          // Numeric için sayısal değeri string olarak kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using numeric default value:', defaultAnswer);
        }
        
        // Question update için veri hazırla
        const questionData = {
          questionText: questionForm.questionText,
          type: questionForm.type,
          defaultAnswer: defaultAnswer, // null yerine uygun değer
          // Seçenekleri parent-child formatında koru
          options: (questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') ? questionForm.options : []
        };
        
        console.log('Sending question data with parent-child options:', questionData);
        console.log('Options in detail:', JSON.stringify(questionData.options, null, 2));
        
        try {
          console.log('Updating question with ID:', questionId, questionData);
          // API'ye gönder ve sonucu al
          const response = await SurveyService.updateQuestion(questionId, questionData);
          
          console.log('Question updated successfully, response:', response);
          
          // API yanıtındaki formatı kontrol edelim
          let updatedQuestion;
          if (response && response.question) {
            updatedQuestion = response.question;
          } else if (response && response.data && response.data.question) {
            updatedQuestion = response.data.question;
          } else {
            // Eğer beklenen formatta değilse, yanıtın kendisini kullan
            updatedQuestion = response;
          }
          
          console.log('Processed updated question:', updatedQuestion);
          
          // Soru verilerini güncelle
          if (updatedQuestion) {
            updatedQuestions[editingQuestionIndex] = updatedQuestion;
            setSuccessMessage('Soru başarıyla güncellendi');
          } else {
            throw new Error('Sunucudan geçerli soru verileri alınamadı');
          }
        } catch (updateError) {
          console.error('Error updating question:', updateError);
          setError(typeof updateError === 'string' ? updateError : 'Soru güncellenirken bir hata oluştu');
          setLoading(false);
          return;
        }
      } else {
        // Yeni soru ekle
        // Default değeri hazırla
        let defaultAnswer = null;
        if (questionForm.type === 'datetime' && questionForm.defaultAnswer) {
          try {
            // Tarih için ISO string formatını kullan
            const dateValue = new Date(questionForm.defaultAnswer);
            if (!isNaN(dateValue.getTime())) {
              defaultAnswer = dateValue.toISOString();
              console.log('Using datetime default value:', defaultAnswer);
            } else {
              console.warn('Invalid datetime, using current time');
              defaultAnswer = new Date().toISOString();
            }
          } catch (error) {
            console.error('Error processing date:', error);
            defaultAnswer = new Date().toISOString();
          }
        } else if (questionForm.type === 'rating' && questionForm.defaultAnswer) {
          // Rating için string olarak değeri kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using rating default value:', defaultAnswer);
        } else if ((questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') && questionForm.defaultAnswer) {
          // Multiple choice ve dropdown için seçilen değeri kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using choice default value:', defaultAnswer);
        } else if (questionForm.type === 'numeric' && questionForm.defaultAnswer !== null && questionForm.defaultAnswer !== undefined && questionForm.defaultAnswer !== '') {
          // Numeric için sayısal değeri string olarak kullan
          defaultAnswer = questionForm.defaultAnswer.toString();
          console.log('Using numeric default value:', defaultAnswer);
        }
        
        const newQuestion = {
          questionText: questionForm.questionText,
          type: questionForm.type,
          defaultAnswer: defaultAnswer,
          options: (questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') ? questionForm.options : [],
        };
        
        console.log('Adding new question with parent-child options:', newQuestion);
        console.log('New question options in detail:', JSON.stringify(newQuestion.options, null, 2));
        
        try {
          // API'ye gönder
          const addedQuestion = await SurveyService.addQuestionToSurvey(id, newQuestion);
          console.log('Question added successfully, response:', addedQuestion);
          
          // API yanıtını işle, options'ları düzgün formatta olsun
          // Parent-child formatını koru
          if (addedQuestion && (newQuestion.type === 'multiple_choice' || newQuestion.type === 'dropdown')) {
            // API yanıtında options olup olmadığını kontrol et
            if (!addedQuestion.options || !Array.isArray(addedQuestion.options) || addedQuestion.options.length === 0) {
              // Eğer API options döndürmediyse, kendi options'larımızı oluşturalım
              addedQuestion.options = newQuestion.options.map(opt => {
                if (typeof opt === 'string') {
                  return {
                    optionText: opt,
                    // Gerçek bir ID olmasa da placeholder bir değer
                    id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                  };
                } else if (opt && typeof opt === 'object' && opt.optionText) {
                  // Parent-child formatını koru
                  return {
                    optionText: opt.optionText,
                    children: opt.children || null,
                    // Gerçek bir ID olmasa da placeholder bir değer
                    id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                  };
                } else {
                  return {
                    optionText: String(opt),
                    id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                  };
                }
              });
              console.log('Added missing options to question with parent-child support:', addedQuestion.options);
            }
          }
          
          // Başarılı ise listeye ekle
          updatedQuestions.push(addedQuestion);
          setSuccessMessage('Soru başarıyla eklendi');
        } catch (error) {
          console.error('Error adding question:', error);
          setError(typeof error === 'string' ? error : 'Soru eklenirken bir hata oluştu');
          setLoading(false);
          return;
        }
      }
      
      // Anket state'ini güncelle
      setSurvey({
        ...survey,
        questions: updatedQuestions,
      });
      
      // Dialogu kapat ve formu temizle
      setQuestionDialogOpen(false);
      resetQuestionForm();
    } catch (err) {
      console.error('Error saving question:', err);
      setError(typeof err === 'string' ? err : 'Soru kaydedilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Soru sil
  const handleDeleteQuestion = async () => {
    if (deletingQuestionIndex < 0 || !survey) return;
    
    setLoading(true);
    setError('');
    
    try {
      const questionToDelete = survey.questions[deletingQuestionIndex];
      
      // API'ye istek gönder
      if (questionToDelete.id) {
        await SurveyService.deleteQuestion(questionToDelete.id);
      }
      
      const updatedQuestions = [...survey.questions];
      updatedQuestions.splice(deletingQuestionIndex, 1);
      
      setSurvey({
        ...survey,
        questions: updatedQuestions,
      });
      
      setSuccessMessage('Soru başarıyla silindi');
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error('Error deleting question:', err);
      setError(typeof err === 'string' ? err : 'Soru silinirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };
  
  // Ana sayfaya dön
  const handleGoBack = () => {
    navigate('/surveys');
  };

  const { enqueueSnackbar } = useSnackbar();
  const [titleUpdateLoading, setTitleUpdateLoading] = useState(false);

  if (loading && !survey) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }
  console.log("deNEME", survey?.questions);
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={handleGoBack} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1" gutterBottom>
            {survey?.title || 'Anket Detayı'}
          </Typography>
        </Box>
        <Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={handleSaveSurvey}
            disabled={loading}
            sx={{ mr: 2 }}
          >
            Kaydet
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenQuestionDialog()}
          >
            Soru Ekle
          </Button>
        </Box>
      </Box>

      {/* Hata mesajı */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Anket bilgileri */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Anket Bilgileri
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Anket Başlığı"
              variant="outlined"
              value={titleInput}
              onChange={handleTitleChange}
              onBlur={handleTitleBlur}
              disabled={loading || titleUpdateLoading}
              InputProps={{
                endAdornment: titleUpdateLoading && (
                  <InputAdornment position="end">
                    <CircularProgress size={20} />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Fabrika"
              value={survey?.factory?.name || 'Belirtilmemiş'}
              disabled
            />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Oluşturulma Tarihi: {survey?.createDate ? new Date(survey.createDate).toLocaleString('tr-TR') : '-'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Sorular bölümü */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">
            Sorular {survey?.questions?.length > 0 ? `(${survey.questions.length})` : ''}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenQuestionDialog()}
          >
            Soru Ekle
          </Button>
        </Box>

        {!survey?.questions || !Array.isArray(survey?.questions) || survey?.questions?.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              Bu ankette henüz soru bulunmuyor. "Soru Ekle" butonuna tıklayarak soru ekleyebilirsiniz.
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {survey.questions.map((question, index) => (
              <Paper 
                key={index} 
                elevation={2} 
                sx={{ 
                  mb: 2, 
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box sx={{ 
                  p: 2, 
                  borderBottom: '1px solid', 
                  borderColor: 'divider',
                  backgroundColor: 'grey.50', 
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      Soru {index + 1}: {question.questionText || 'Soru metni yok'}
                    </Typography>
                    {question.required && (
                      <Typography 
                        variant="caption" 
                        sx={{ ml: 1, color: 'error.main', fontWeight: 'bold' }}
                      >
                        (Zorunlu)
                      </Typography>
                    )}
                  </Box>
                  <Box>
                    <IconButton onClick={() => handleOpenQuestionDialog(index)} color="primary" size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      onClick={() => {
                        setDeletingQuestionIndex(index);
                        setDeleteDialogOpen(true);
                      }}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>Tür:</strong> {
                      (() => {
                        switch(question.type) {
                          case 'text': return 'Metin';
                          case 'multiple_choice': return 'Çoktan Seçmeli';
                          case 'dropdown': return 'Açılır Liste';
                          case 'rating': return 'Derecelendirme';
                          case 'datetime': return 'Tarih';
                          case 'numeric': return 'Sayısal';
                          default: return question.type;
                        }
                      })()
                    }
                  </Typography>
                  
                  {(question.type === 'multiple_choice' || question.type === 'dropdown') && 
                   question.options && 
                   Array.isArray(question.options) && 
                   question.options.length > 0 ? (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                        Seçenekler:
                      </Typography>
                      <List sx={{ pl: 2 }}>
                        {question.options
                          .filter(option => !option.parentId) // Sadece parent option'ları göster
                          .map((option, optIndex) => {
                          const optionText = typeof option === 'string' ? option : (option.optionText || String(option));
                          const isDefault = question.defaultAnswer === optIndex.toString();
                          
                          // Child options'ları bul
                          const childOptions = question.options.filter(childOpt => 
                            childOpt.parentId === option.id
                          );
                          
                          return (
                            <Box key={option.id || optIndex} sx={{ mb: 1 }}>
                              {/* Ana option */}
                              <ListItem sx={{ py: 0.5, px: 1 }}>
                                <Box 
                                  sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center',
                                    p: 1,
                                    borderRadius: 1,
                                    backgroundColor: isDefault ? 'primary.light' : 'action.hover',
                                    width: '100%'
                                  }}
                                >
                                  <Typography 
                                    variant="body2"
                                    sx={{ 
                                      color: isDefault ? 'white' : 'text.primary',
                                      fontWeight: isDefault ? 'bold' : 'normal'
                                    }}
                                  >
                                    {optIndex + 1}. {optionText}
                                    {isDefault && ' (Varsayılan)'}
                                  </Typography>
                                </Box>
                              </ListItem>

                              {/* Sub options */}
                              {childOptions.length > 0 && (
                                <Box sx={{ ml: 4, pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                                    Alt seçenekler:
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {childOptions.map((child, childIndex) => (
                                      <Chip
                                        key={child.id || childIndex}
                                        label={child.optionText}
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontSize: '0.75rem' }}
                                      />
                                    ))}
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          );
                        })}
                      </List>
                    </Box>
                  ) : question.type === 'text' ? (
                    <Box sx={{ mt: 2, p: 1, backgroundColor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        Bu soru için metin girişi yapılacak.
                      </Typography>
                    </Box>
                  ) : question.type === 'datetime' ? (
                    <Box sx={{ mt: 2, p: 1, backgroundColor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        Bu soru için tarih/zaman girişi yapılacak.
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, p: 1, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ mr: 1, fontWeight: 'bold' }}>
                          Önizleme:
                        </Typography>
                        <Box sx={{ 
                          p: 1, 
                          backgroundColor: 'background.paper', 
                          borderRadius: 1, 
                          border: '1px solid', 
                          borderColor: 'divider',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <Typography variant="body2" color="primary">
                            {question.defaultAnswer 
                              ? safeFormatDate(question.defaultAnswer)
                              : safeFormatDate(new Date().toISOString())}
                          </Typography>
                          <Typography variant="body2" sx={{ mx: 1 }}>📅⏰</Typography>
                        </Box>
                        {question.defaultAnswer && (
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                            (Varsayılan)
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ) : question.type === 'rating' ? (
                    <Box sx={{ mt: 2, p: 1, backgroundColor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        Bu soru için derecelendirme yapılacak.
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, p: 1, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ mr: 1, fontWeight: 'bold' }}>
                          Önizleme:
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 300 }}>
                          {/* 1-10 arası değer gösteren bar ve slider'ın dış container'ı */}
                          <Box sx={{ position: 'relative', width: '100%', mt: 1, mb: 3 }}>
                            {/* Sadece 1 ve 10 sayıları */}
                            <Box sx={{ position: 'relative', width: '100%', height: 20, display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="caption">1</Typography>
                              <Typography variant="caption">10</Typography>
                            </Box>
                            
                            {/* Slider bar - temiz görünüm */}
                            <Box sx={{ 
                              width: '100%',
                              height: 4,
                              borderRadius: 4,
                              backgroundColor: 'grey.300',
                              position: 'relative',
                              mt: 1
                            }}>
                              {/* Renkli dolan kısım */}
                              <Box sx={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                height: '100%',
                                borderRadius: 4,
                                width: `${((question.defaultAnswer ? parseInt(question.defaultAnswer) : 5) / 10) * 100}%`,
                                backgroundColor: 'primary.main'
                              }} />
                              {/* Kaydırıcı top */}
                              <Box sx={{
                                position: 'absolute',
                                left: `calc(${((question.defaultAnswer ? parseInt(question.defaultAnswer) : 5) / 10) * 100}% - 8px)`,
                                top: -6,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                backgroundColor: 'primary.dark',
                                border: '2px solid white',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                              }} />
                            </Box>
                          </Box>
                          
                          {/* Sayı etiketi */}
                          <Box sx={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
                            <Typography variant="body2" align="center" sx={{ fontWeight: 'bold' }}>
                              Seçilen değer: {question.defaultAnswer ? question.defaultAnswer : "5"}/10
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      {(question.type === 'multiple_choice' || question.type === 'dropdown')
                        ? 'Bu soru için henüz seçenek eklenmemiş.' 
                        : 'Bu soru için giriş tipi belirtilmemiş.'}
                    </Typography>
                  )}
                </Box>
              </Paper>
            ))}
          </List>
        )}
      </Paper>

      {/* Soru ekle/düzenle dialog */}
      <Dialog open={questionDialogOpen} onClose={handleCloseQuestionDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingQuestionIndex >= 0 ? 'Soruyu Düzenle' : 'Yeni Soru Ekle'}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="questionText"
            label="Soru Metni"
            type="text"
            fullWidth
            variant="outlined"
            value={questionForm.questionText}
            onChange={handleQuestionFormChange}
            error={!!questionError}
            helperText={questionError}
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Soru Tipi</InputLabel>
            <Select
              name="type"
              value={questionForm.type}
              label="Soru Tipi"
              onChange={handleQuestionFormChange}
            >
              {questionTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  name="required"
                  checked={questionForm.required}
                  onChange={handleQuestionFormChange}
                />
              }
              label="Zorunlu soru"
            />
          </FormGroup>
          
          {/* Seçenek alanı - dropdown ve multiple_choice için göster */}
          {(questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') && (
            <Box sx={{ mt: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Seçenekler:
              </Typography>
              
              {questionForm.options.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ my: 2, fontStyle: 'italic' }}>
                  Henüz seçenek eklenmedi. En az 2 seçenek eklemelisiniz.
                </Typography>
              ) : (
                <Box sx={{ mb: 2 }}>
                  {questionForm.options.map((option, index) => (
                    <Box key={index} sx={{ mb: 2 }}>
                      {/* Ana option */}
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" sx={{ mr: 2, minWidth: '24px' }}>
                          {index + 1}.
                        </Typography>
                        <TextField
                          size="small"
                          value={getOptionText(option)}
                          disabled
                          sx={{ flex: 1, mr: 1 }}
                        />
                        <Radio
                          size="small"
                          checked={questionForm.defaultAnswer === index.toString()}
                          onChange={() => {
                            handleQuestionFormChange({
                              target: {
                                name: 'defaultAnswer',
                                value: index.toString()
                              }
                            });
                          }}
                          sx={{ mx: 1 }}
                        />
                        <IconButton 
                          onClick={() => handleOpenSubOptionDialog(index)} 
                          color="primary" 
                          size="small"
                          title="Alt seçenek ekle"
                        >
                          <AddCircleIcon />
                        </IconButton>
                        <IconButton onClick={() => handleRemoveOption(index)} color="error" size="small">
                          <DeleteIcon />
                        </IconButton>
                      </Box>

                      {/* Sub options gösterimi */}
                      {hasChildren(option) && (
                        <Box sx={{ ml: 4, pl: 2, borderLeft: '2px solid #e0e0e0' }}>
                          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                            Alt seçenekler:
                          </Typography>
                          {option.children.map((child, childIndex) => (
                            <Chip
                              key={childIndex}
                              label={child}
                              size="small"
                              variant="outlined"
                              sx={{ mr: 1, mb: 1 }}
                              onDelete={() => handleRemoveChildOption(index, childIndex)}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TextField
                  size="small"
                  placeholder="Yeni seçenek"
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  sx={{ flex: 1, mr: 1 }}
                  error={optionErrors.length > 0}
                  helperText={optionErrors[0]}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && newOption.trim()) {
                      e.preventDefault();
                      handleAddOption();
                    }
                  }}
                />
                <Button variant="contained" onClick={handleAddOption} size="small">
                  Ekle
                </Button>
              </Box>
              
              {questionForm.options.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                  Varsayılan seçeneği belirlemek için yanındaki radyo düğmesini işaretleyin.
                </Typography>
              )}
            </Box>
          )}
          
          {/* Tarih alanı - datetime tipi için göster */}
          {questionForm.type === 'datetime' && (
            <Box sx={{ mt: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Varsayılan Tarih ve Saat:
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Tarih"
                  type="date"
                  name="dateValue"
                  value={
                    questionForm.defaultAnswer && isValidDate(questionForm.defaultAnswer)
                      ? new Date(questionForm.defaultAnswer).toISOString().split('T')[0] 
                      : new Date().toISOString().split('T')[0]
                  }
                  onChange={(e) => {
                    try {
                      // Tarih bileşeni
                      const dateStr = e.target.value; // YYYY-MM-DD
                      
                      // Saat bileşeni - mevcut saati korumaya çalış
                      let timeStr = "00:00:00";
                      
                      if (questionForm.defaultAnswer && isValidDate(questionForm.defaultAnswer)) {
                        const date = new Date(questionForm.defaultAnswer);
                        const h = date.getHours().toString().padStart(2, '0');
                        const m = date.getMinutes().toString().padStart(2, '0');
                        const s = date.getSeconds().toString().padStart(2, '0');
                        timeStr = `${h}:${m}:${s}`;
                      }
                      
                      // ISO string formatını oluştur (Z olmadan)
                      const isoString = `${dateStr}T${timeStr}`;
                      
                      // Tarihi yerel saat dilimine göre oluştur
                      const localDate = new Date(isoString);
                      
                      // Şimdi bunu UTC'ye çevir
                      handleQuestionFormChange({
                        target: {
                          name: 'defaultAnswer',
                          value: localDate.toISOString()
                        }
                      });
                    } catch (error) {
                      console.error('Date parsing error:', error);
                      // Hata durumunda varsayılan tarihi kullan
                      handleQuestionFormChange({
                        target: {
                          name: 'defaultAnswer',
                          value: new Date().toISOString()
                        }
                      });
                    }
                  }}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  fullWidth
                />
                
                <TextField
                  label="Saat"
                  type="time"
                  name="timeValue"
                  value={
                    questionForm.defaultAnswer && isValidDate(questionForm.defaultAnswer)
                      ? formatTimeFromDate(new Date(questionForm.defaultAnswer))
                      : formatTimeFromDate(new Date())
                  }
                  onChange={(e) => {
                    try {
                      // Saat bileşeni
                      const timeStr = e.target.value; // HH:MM
                      
                      // Tarih bileşeni - mevcut tarihi korumaya çalış
                      let dateStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
                      
                      if (questionForm.defaultAnswer && isValidDate(questionForm.defaultAnswer)) {
                        dateStr = new Date(questionForm.defaultAnswer).toISOString().split('T')[0];
                      }
                      
                      // ISO string formatını oluştur (Z olmadan)
                      const isoString = `${dateStr}T${timeStr}:00`;
                      
                      // Tarihi yerel saat dilimine göre oluştur
                      const localDate = new Date(isoString);
                      
                      // Şimdi bunu UTC'ye çevir
                      handleQuestionFormChange({
                        target: {
                          name: 'defaultAnswer',
                          value: localDate.toISOString()
                        }
                      });
                    } catch (error) {
                      console.error('Time parsing error:', error);
                      // Hata durumunda varsayılan zamanı kullan
                      handleQuestionFormChange({
                        target: {
                          name: 'defaultAnswer',
                          value: new Date().toISOString()
                        }
                      });
                    }
                  }}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  fullWidth
                />
              </Box>
              
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Varsayılan tarih ve saati seçin (isteğe bağlı)
              </Typography>
            </Box>
          )}
          
          {/* Derecelendirme alanı - rating tipi için göster */}
          {questionForm.type === 'rating' && (
            <Box sx={{ mt: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Varsayılan Derecelendirme (1-10):
              </Typography>
              
              <Box sx={{ px: 2, py: 3 }}>
                {/* Sadece 1 ve 10 sayıları */}
                <Box sx={{ position: 'relative', width: '100%', height: 20, display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="caption">1</Typography>
                  <Typography variant="caption">10</Typography>
                </Box>
                
                {/* Temizlenmiş slider */}
                <Box
                  sx={{
                    width: '100%',
                    height: 4,
                    borderRadius: 2,
                    bgcolor: 'grey.300',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  onClick={(e) => {
                    // Tıklanan konuma göre değeri hesapla (1-10 arası)
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const percentage = x / rect.width;
                    const value = Math.max(1, Math.min(10, Math.round(percentage * 10)));
                    
                    handleQuestionFormChange({
                      target: {
                        name: 'defaultAnswer',
                        value: value.toString()
                      }
                    });
                  }}
                >
                  {/* Uç çizgileri */}
                  <Box sx={{ position: 'absolute', left: 0, top: -4, width: 2, height: 12, bgcolor: 'grey.500' }} />
                  <Box sx={{ position: 'absolute', right: 0, top: -4, width: 2, height: 12, bgcolor: 'grey.500' }} />
                  
                  {/* Seçilen değere göre dolan kısım */}
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      height: '100%',
                      width: `${((parseInt(questionForm.defaultAnswer) || 5) / 10) * 100}%`,
                      bgcolor: 'primary.main',
                      borderRadius: 2
                    }}
                  />
                  
                  {/* Kaydırılabilir top */}
                  <Box
                    sx={{
                      position: 'absolute',
                      left: `calc(${((parseInt(questionForm.defaultAnswer) || 5) / 10) * 100}% - 8px)`,
                      top: -6,
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      bgcolor: 'primary.dark',
                      border: '2px solid white',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                      cursor: 'grab',
                      '&:hover': {
                        transform: 'scale(1.1)',
                        boxShadow: '0 3px 6px rgba(0,0,0,0.3)'
                      },
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      zIndex: 1
                    }}
                    draggable
                    onDragStart={(e) => {
                      // Sürükleme başladığında hayalet görüntü oluşturma
                      const dragImg = document.createElement('img');
                      dragImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                      e.dataTransfer.setDragImage(dragImg, 0, 0);
                    }}
                    onDrag={(e) => {
                      if (e.clientX === 0) return; // Sürükleme bittiğinde
                      
                      // Sürükleme konumuna göre değeri hesapla
                      const rect = e.currentTarget.parentElement.getBoundingClientRect();
                      const x = e.clientX - rect.left;
                      const percentage = x / rect.width;
                      const value = Math.max(1, Math.min(10, Math.round(percentage * 10)));
                      
                      if (value.toString() !== questionForm.defaultAnswer) {
                        handleQuestionFormChange({
                          target: {
                            name: 'defaultAnswer',
                            value: value.toString()
                          }
                        });
                      }
                    }}
                  />
                </Box>
                
                {/* Seçilen değer göstergesi */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Typography variant="body1" fontWeight="bold">
                    Seçilen değer: {questionForm.defaultAnswer || "5"}/10
                  </Typography>
                </Box>
                
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                  Slider'ı sürükleyerek veya tıklayarak değeri belirleyin
                </Typography>
              </Box>
            </Box>
          )}
          
          {/* Numeric alanı - numeric tipi için göster */}
          {questionForm.type === 'numeric' && (
            <Box sx={{ mt: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Varsayılan Sayısal Değer:
              </Typography>
              <TextField
                label="Varsayılan Değer"
                type="number"
                name="defaultAnswer"
                value={questionForm.defaultAnswer !== null && questionForm.defaultAnswer !== undefined ? questionForm.defaultAnswer : ''}
                onChange={(e) => {
                  handleQuestionFormChange({
                    target: {
                      name: 'defaultAnswer',
                      value: e.target.value
                    }
                  });
                }}
                fullWidth
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Bu alanı boş bırakırsanız, varsayılan değer atanmaz.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseQuestionDialog}>İptal</Button>
          <Button 
            onClick={handleSaveQuestion} 
            variant="contained" 
            disabled={loading || ((questionForm.type === 'multiple_choice' || questionForm.type === 'dropdown') && questionForm.options.length < 2)}
          >
            {loading ? <CircularProgress size={24} /> : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Soru silme dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Soruyu Sil</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bu soruyu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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
          <Button onClick={handleDeleteQuestion} color="error" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Sil'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Sub option dialog */}
      <Dialog open={subOptionDialogOpen} onClose={handleCloseSubOptionDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Alt Seçenekler Düzenle
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            "{currentParentIndex >= 0 ? getOptionText(questionForm.options[currentParentIndex]) : ''}" 
            seçeneği için alt seçenekleri düzenleyin:
          </Typography>
          
          {newSubOptions.map((subOption, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TextField
                size="small"
                placeholder={`Alt seçenek ${index + 1}`}
                value={subOption}
                onChange={(e) => handleSubOptionChange(index, e.target.value)}
                sx={{ flex: 1, mr: 1 }}
                error={subOptionErrors.length > 0}
                helperText={index === 0 ? subOptionErrors[0] : ''}
              />
              {newSubOptions.length > 1 && (
                <IconButton 
                  onClick={() => handleRemoveSubOptionField(index)} 
                  color="error" 
                  size="small"
                  title="Alt seçeneği sil"
                >
                  <DeleteIcon />
                </IconButton>
              )}
            </Box>
          ))}
          
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 2 }}>
            <Button 
              startIcon={<AddIcon />} 
              onClick={handleAddSubOptionField}
              variant="outlined"
              size="small"
            >
              Alt Seçenek Ekle
            </Button>
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="caption" color="text.secondary">
            • Mevcut alt seçenekleri düzenleyebilir veya silebilirsiniz
            <br />
            • "Alt Seçenek Ekle" ile yeni alt seçenek ekleyebilirsiniz
            <br />
            • Değişiklikleri kaydetmek için "Kaydet" butonuna tıklayın
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseSubOptionDialog}>İptal</Button>
          <Button 
            onClick={handleSaveSubOptions} 
            variant="contained"
            disabled={newSubOptions.every(sub => !sub.trim())}
          >
            Kaydet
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

export default SurveyDetail; 