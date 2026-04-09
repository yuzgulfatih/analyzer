import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Paper, 
  Grid,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Card,
  CardContent,
  CardHeader,
  CardActionArea,
  Collapse,
  IconButton,
  Tooltip,
  Chip,
  Menu,
  MenuItem
} from '@mui/material';
import { 
  Person, 
  QuestionAnswer, 
  Description, 
  AccessTime, 
  ExpandMore as ExpandMoreIcon,
  ChevronRight,
  ArrowBack,
  FilterList
} from '@mui/icons-material';
import { formatDistance, format } from 'date-fns';
import { styled } from '@mui/material/styles';

import SurveyService from '../services/survey.service';
import Loader from '../components/Loader';

// Styled expand button for the card
const ExpandMore = styled((props) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme, expand }) => ({
  transform: !expand ? 'rotate(0deg)' : 'rotate(180deg)',
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
}));

/**
 * Survey Answers component displaying surveys, responders, and their answers
 */
const SurveyAnswers = () => {
  const [step, setStep] = useState('surveys'); // 'surveys', 'questions', 'question-answers'
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [questionAnswers, setQuestionAnswers] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [filterOption, setFilterOption] = useState('all'); // 'all'
  
  // Fetch all surveys with answer information on component mount
  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        setLoading(true);
        const surveysData = await SurveyService.getSurveysWithAnswers();
        setSurveys(surveysData);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch surveys:', error);
        setError('Failed to load surveys. Please try again later.');
        setLoading(false);
      }
    };

    fetchSurveys();
  }, []);

  // Handle filter menu open
  const handleFilterMenuOpen = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  // Handle filter menu close
  const handleFilterMenuClose = () => {
    setFilterAnchorEl(null);
  };

  // Handle filter selection
  const handleFilterSelect = (option) => {
    setFilterOption(option);
    handleFilterMenuClose();
  };

  // Filter surveys based on selected option
  const filteredSurveys = surveys.filter(survey => {
    // For now, just show all surveys since we don't calculate responder count on initial load
    // Users can check responses by clicking "View Responses"
    return true;
  });

  // Handle selecting a survey to view its questions
  const handleViewSurvey = async (survey) => {
    try {
      setError(null);
      setLoadingQuestions(true);
      
      // Fetch the complete survey details to get questions
      console.log(`Attempting to fetch complete survey details for ID: ${survey.id}`);
      const surveyDetails = await SurveyService.getSurveyById(survey.id);
      
      if (surveyDetails && surveyDetails.questions && surveyDetails.questions.length > 0) {
        console.log(`Successfully fetched survey details with ${surveyDetails.questions.length} questions`);
        setSelectedSurvey(surveyDetails);
        setQuestions(surveyDetails.questions);
      } else {
        console.log('Could not fetch survey questions or no questions found');
        setError('No questions found for this survey.');
        setLoadingQuestions(false);
        return;
      }
      
      setStep('questions');
      setLoadingQuestions(false);
    } catch (error) {
      console.error(`Failed to fetch questions for survey ID ${survey?.id}:`, error);
      setError(`Failed to load questions: ${error.message || 'Unknown error'}. Please try again later.`);
      setLoadingQuestions(false);
    }
  };

  // Handle selecting a question to view all answers to that question
  const handleViewQuestionAnswers = async (question) => {
    try {
      setError(null);
      
      if (!selectedSurvey) {
        setError('No survey selected. Please select a survey first.');
        return;
      }
      
      setLoadingAnswers(true);
      setSelectedQuestion(question);
      
      console.log(`Fetching all answers for survey ${selectedSurvey.id} and question ${question.id}`);
      
      // Use the optimized endpoint that directly returns answers for this specific question
      const questionAnswersData = await SurveyService.getQuestionAnswers(selectedSurvey.id, question.id);
      
      console.log(`✅ Received ${questionAnswersData?.length || 0} answers for question "${question.questionText}"`);
      
      if (!questionAnswersData || questionAnswersData.length === 0) {
        console.log('No answers found for this question');
        setQuestionAnswers([]);
      } else {        
        // Safety check: ensure questionAnswersData is an array
        const safeAnswersArray = Array.isArray(questionAnswersData) ? questionAnswersData : [];
        setQuestionAnswers(safeAnswersArray);
      }
      
      setStep('question-answers');
      setLoadingAnswers(false);
    } catch (error) {
      console.error(`Failed to fetch answers for question ${question?.id}:`, error);
      setError(`Failed to load question answers: ${error.message || 'Unknown error'}. Please try again later.`);
      setLoadingAnswers(false);
    }
  };

  // Handle going back to the surveys list
  const handleBackToSurveys = () => {
    setStep('surveys');
    setSelectedSurvey(null);
    setQuestions([]);
  };

  // Handle going back to the questions list
  const handleBackToQuestions = () => {
    setStep('questions');
    setSelectedQuestion(null);
    setQuestionAnswers([]);
  };

  // Handle expanding/collapsing a card
  const handleExpandCard = (cardId) => {
    setExpandedCardId(expandedCardId === cardId ? null : cardId);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return formatDistance(date, new Date(), { addSuffix: true });
    } catch (e) {
      return dateString;
    }
  };

  // Format date in a more readable format
  const formatReadableDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return format(date, 'PPP'); // e.g. "Apr 29, 2023"
    } catch (e) {
      return dateString;
    }
  };

  // Get avatar color based on first letter of text
  const getAvatarColor = (text) => {
    const colors = [
      '#F44336', '#E91E63', '#9C27B0', '#673AB7', 
      '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4', 
      '#009688', '#4CAF50', '#8BC34A', '#CDDC39', 
      '#FFC107', '#FF9800', '#FF5722'
    ];
    
    const firstChar = (text || '').charAt(0).toUpperCase();
    const charCode = firstChar.charCodeAt(0);
    return colors[charCode % colors.length];
  };

  // Get avatar letter for questions
  const getQuestionAvatarLetter = (question) => {
    if (question.questionText) return question.questionText.charAt(0).toUpperCase();
    return 'Q';
  };

  // Render Surveys List
  const renderSurveysList = () => {
    if (loading) {
      return <Loader />;
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      );
    }

    if (filteredSurveys.length === 0) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No surveys found</Typography>
          <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
            There are currently no surveys in the system.
          </Typography>
        </Paper>
      );
    }

    return (
      <Grid container spacing={3}>
        {filteredSurveys.map(survey => (
          <Grid item xs={12} sm={6} md={4} key={survey.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3
                }
              }}
            >
              <CardActionArea onClick={() => handleViewSurvey(survey)}>
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <QuestionAnswer />
                    </Avatar>
                  }
                  title={survey.title}
                  subheader={`Created ${formatDate(survey.createDate)}`}
                />
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <QuestionAnswer sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Survey Questions & Responses
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <AccessTime sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Updated {formatDate(survey.updatedAt)}
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
              <Box sx={{ mt: 'auto', p: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Person />}
                  onClick={() => handleViewSurvey(survey)}
                >
                  View Responses
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  // Render Questions List
  const renderQuestionsList = () => {
    if (loadingQuestions) {
      return <Loader message="Loading questions..." />;
    }

    if (!selectedSurvey) {
      return (
        <Alert severity="error" sx={{ mb: 3 }}>
          No survey selected. Please select a survey first.
        </Alert>
      );
    }

    if (questions.length === 0) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No questions found</Typography>
          <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
            This survey has no questions yet.
          </Typography>
        </Paper>
      );
    }

    return (
      <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
        {questions.map((question, index) => (
          <React.Fragment key={question.id}>
            <ListItem 
              alignItems="flex-start"
              button
              onClick={() => handleViewQuestionAnswers(question)}
              secondaryAction={
                <IconButton edge="end" aria-label="view">
                  <ChevronRight />
                </IconButton>
              }
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: getAvatarColor(question.questionText) }}>
                  {getQuestionAvatarLetter(question)}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="subtitle1" component="div">
                    {question.questionText}
                  </Typography>
                }
                secondary={
                  <React.Fragment>
                    <Typography
                      sx={{ display: 'block' }}
                      component="span"
                      variant="body2"
                      color="text.primary"
                    >
                      Type: {question.type}
                    </Typography>
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                    >
                      Created {formatDate(question.createDate)}
                    </Typography>
                  </React.Fragment>
                }
              />
            </ListItem>
            {index < questions.length - 1 && <Divider variant="inset" component="li" />}
          </React.Fragment>
        ))}
      </List>
    );
  };

  // Render User Answers
  const renderQuestionAnswers = () => {
    if (loadingAnswers) {
      return <Loader message={`Loading answers for "${selectedQuestion?.questionText || 'question'}"...`} />;
    }

    if (!selectedSurvey || !selectedQuestion) {
      return (
        <Alert severity="error" sx={{ mb: 3 }}>
          No survey or question selected. Please select a survey and question first.
        </Alert>
      );
    }

    if (questionAnswers.length === 0) {
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No answers found</Typography>
          <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
            No one has provided any answers for this question yet.
          </Typography>
        </Paper>
      );
    }

    return (
      <Box sx={{ mt: 2 }}>
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Survey: {selectedSurvey.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Question: {selectedQuestion.questionText}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Answers: {Array.isArray(questionAnswers) ? questionAnswers.length : 0}
          </Typography>
        </Paper>
        
        {Array.isArray(questionAnswers) && questionAnswers.map((answer, index) => {
          // Ensure we have valid question data
          const questionText = answer.questionText || (answer.question ? answer.question.questionText : 'Question text not available');
          const questionType = answer.questionType || (answer.question ? answer.question.type : 'text');
          const answerText = answer.answerText || (answer.option?.optionText || 'No answer provided');
          const questionId = answer.questionId || (answer.question ? answer.question.id : null);
          const answerId = answer.id || `answer-${index}`;
          const answerDate = answer.createDate || answer.answerDate;
          const userName = answer.userName || `User ${answer.userId}`;
          const userEmail = answer.userEmail || '';
          
          // Try to find the complete question details from the survey data
          let questionOptions = [];
          if (questionType === 'multiple_choice') {
            // First try to get options from the answer
            if (answer.question?.options && Array.isArray(answer.question.options)) {
              questionOptions = answer.question.options;
            } 
            // If not available, try to get from the survey details
            else if (selectedSurvey.questions) {
              const questionDetails = selectedSurvey.questions.find(q => q.id === questionId);
              if (questionDetails && questionDetails.options) {
                questionOptions = questionDetails.options;
              }
            }
          }
          
          return (
            <Card key={answerId} variant="outlined" sx={{ mb: 3 }}>
              <CardHeader
                title={`Answer ${index + 1} - ${userName}`}
                subheader={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Chip 
                      size="small" 
                      label={questionType === 'multiple_choice' ? 'Multiple Choice' : questionType} 
                      color={questionType === 'multiple_choice' ? 'primary' : 'secondary'} 
                    />
                    <Chip 
                      size="small" 
                      label={formatDate(answerDate)}
                      variant="outlined"
                      color="default"
                    />
                  </Box>
                }
                action={
                  <ExpandMore
                    expand={expandedCardId === answerId}
                    onClick={() => handleExpandCard(answerId)}
                    aria-expanded={expandedCardId === answerId}
                    aria-label="show more"
                  >
                    <ExpandMoreIcon />
                  </ExpandMore>
                }
              />
              <CardContent>
                <Typography variant="subtitle1" component="div" gutterBottom>
                  {questionText}
                </Typography>
                <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Answer:
                  </Typography>
                  <Typography variant="body1" component="div" fontWeight="medium" sx={{ mb: 2 }}>
                    {answerText}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    📅 {formatReadableDate(answerDate)}
                  </Typography>
                </Box>
              </CardContent>
              <Collapse in={expandedCardId === answerId} timeout="auto" unmountOnExit>
                <CardContent>
                  <Typography paragraph variant="subtitle2" color="text.secondary">
                    Answer Details:
                  </Typography>
                  <Typography paragraph>
                    <strong>Question ID:</strong> {questionId}
                  </Typography>
                  {questionType === 'multiple_choice' && questionOptions.length > 0 && (
                    <>
                      <Typography paragraph variant="subtitle2" color="text.secondary">
                        Available Options:
                      </Typography>
                      <List dense>
                        {questionOptions.map((option, optIndex) => {
                          const optionId = option.id || `option-${optIndex}`;
                          const isSelected = answer.option && (
                            option.id === answer.option.id || 
                            option.optionText === answer.option.optionText
                          );
                          
                          return (
                            <ListItem key={optionId} disablePadding>
                              <ListItemText 
                                primary={`${optIndex + 1}. ${option.optionText}`}
                                sx={{
                                  '& .MuiTypography-root': {
                                    fontWeight: isSelected ? 'bold' : 'normal',
                                    color: isSelected ? 'primary.main' : 'text.primary'
                                  }
                                }}
                              />
                            </ListItem>
                          );
                        })}
                      </List>
                    </>
                  )}
                  <Typography paragraph variant="subtitle2" color="text.secondary">
                    Timestamp:
                  </Typography>
                  <Typography paragraph>
                    {formatReadableDate(answerDate)}
                  </Typography>
                  <Typography paragraph variant="subtitle2" color="text.secondary">
                    User: {userName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Email: {userEmail}
                  </Typography>
                </CardContent>
              </Collapse>
            </Card>
          );
        })}
      </Box>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header with navigation */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box display="flex" alignItems="center">
          {step !== 'surveys' && (
            <IconButton 
              onClick={step === 'questions' ? handleBackToSurveys : handleBackToQuestions}
              sx={{ mr: 2 }}
              color="primary"
            >
              <ArrowBack />
            </IconButton>
          )}
          <Typography variant="h4" component="h1">
            {step === 'surveys' && 'Survey Answers'}
            {step === 'questions' && selectedSurvey && `Questions: ${selectedSurvey.title}`}
            {step === 'question-answers' && selectedQuestion && `Answers: ${selectedQuestion.questionText}`}
          </Typography>
        </Box>

        {step === 'surveys' && (
          <Box>
            <Tooltip title="Filter surveys">
              <IconButton onClick={handleFilterMenuOpen}>
                <FilterList />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={filterAnchorEl}
              open={Boolean(filterAnchorEl)}
              onClose={handleFilterMenuClose}
            >
              <MenuItem 
                onClick={() => handleFilterSelect('all')}
                selected={filterOption === 'all'}
              >
                All Surveys
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Box>

      {/* Content based on current step */}
      {step === 'surveys' && renderSurveysList()}
      {step === 'questions' && renderQuestionsList()}
      {step === 'question-answers' && renderQuestionAnswers()}
    </Container>
  );
};

export default SurveyAnswers; 