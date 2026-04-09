import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  ExpandMore,
  Person,
  QuestionAnswer,
  BarChart
} from '@mui/icons-material';
import { formatDistance } from 'date-fns';
import SurveyService from '../services/survey.service';
import Loader from './Loader';

/**
 * Survey Details component to show questions, responders, and answers
 */
const SurveyDetails = ({ surveyId, onClose }) => {
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [responders, setResponders] = useState([]);
  const [loadingResponders, setLoadingResponders] = useState(false);
  const [openRespondersDialog, setOpenRespondersDialog] = useState(false);
  const [selectedResponder, setSelectedResponder] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [openAnswersDialog, setOpenAnswersDialog] = useState(false);

  // Fetch survey details on component mount
  useEffect(() => {
    const fetchSurvey = async () => {
      if (!surveyId) return;
      
      try {
        setLoading(true);
        const surveyData = await SurveyService.getSurveyById(surveyId);
        setSurvey(surveyData);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch survey:', error);
        setError('Failed to load survey details. Please try again later.');
        setLoading(false);
      }
    };

    fetchSurvey();
  }, [surveyId]);

  // Handle fetching responders
  const handleFetchResponders = async () => {
    if (!surveyId) return;
    
    try {
      setLoadingResponders(true);
      const respondersList = await SurveyService.getSurveyResponders(surveyId);
      setResponders(respondersList);
      setOpenRespondersDialog(true);
      setLoadingResponders(false);
    } catch (error) {
      console.error('Failed to fetch responders:', error);
      setError('Failed to load responders. Please try again later.');
      setLoadingResponders(false);
    }
  };

  // Handle viewing user answers
  const handleViewUserAnswers = async (responder) => {
    if (!surveyId) return;
    
    try {
      setLoadingAnswers(true);
      setSelectedResponder(responder);
      
      const answersResponse = await SurveyService.getUserSurveyAnswers(surveyId, responder.id);
      setUserAnswers(answersResponse.answers || []);
      
      setOpenAnswersDialog(true);
      setLoadingAnswers(false);
    } catch (error) {
      console.error('Failed to fetch user answers:', error);
      setError('Failed to load user answers. Please try again later.');
      setLoadingAnswers(false);
    }
  };

  // Close responders dialog
  const handleCloseRespondersDialog = () => {
    setOpenRespondersDialog(false);
  };

  // Close answers dialog
  const handleCloseAnswersDialog = () => {
    setOpenAnswersDialog(false);
    setSelectedResponder(null);
    setUserAnswers([]);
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

  // Get avatar letter based on name or email
  const getAvatarLetter = (responder) => {
    if (responder.name) return responder.name.charAt(0).toUpperCase();
    if (responder.email) return responder.email.charAt(0).toUpperCase();
    return 'U';
  };

  if (loading) {
    return <Loader message="Loading survey details..." />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  if (!survey) {
    return (
      <Alert severity="info" sx={{ mb: 3 }}>
        No survey details found.
      </Alert>
    );
  }

  return (
    <Box>
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          {survey.title}
        </Typography>
        <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
          <Chip 
            icon={<Person />} 
            label={`Created by: ${survey.email || 'Unknown'}`} 
            variant="outlined"
            sx={{ mr: 2 }}
          />
          <Chip 
            icon={<BarChart />} 
            label={`Created: ${formatDate(survey.createDate)}`} 
            variant="outlined"
          />
        </Box>
        <Box display="flex" justifyContent="flex-end">
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleFetchResponders}
            startIcon={<QuestionAnswer />}
          >
            View Responders
          </Button>
        </Box>
      </Paper>

      <Typography variant="h6" component="h3" gutterBottom>
        Questions
      </Typography>

      {survey.questions && survey.questions.length > 0 ? (
        survey.questions.map((question, index) => (
          <Accordion key={question.id} sx={{ mb: 2 }}>
            <AccordionSummary
              expandIcon={<ExpandMore />}
              aria-controls={`question-${question.id}-content`}
              id={`question-${question.id}-header`}
            >
              <Typography fontWeight="medium">
                Q{index + 1}: {question.questionText}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Type: {question.type === 'multiple_choice' ? 'Multiple Choice' : 'Text'}
              </Typography>
              
              {question.type === 'multiple_choice' && question.options && (
                <>
                  <Typography variant="body2" sx={{ mt: 1, fontWeight: 'medium' }}>
                    Options:
                  </Typography>
                  <List dense disablePadding>
                    {question.options.map((option, optIndex) => (
                      <ListItem key={option.id} disablePadding sx={{ pl: 2 }}>
                        <ListItemText 
                          primary={`${optIndex + 1}. ${option.optionText}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}
            </AccordionDetails>
          </Accordion>
        ))
      ) : (
        <Typography color="textSecondary">No questions in this survey.</Typography>
      )}

      {/* Responders Dialog */}
      <Dialog
        open={openRespondersDialog}
        onClose={handleCloseRespondersDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Responders for {survey.title}
        </DialogTitle>
        <DialogContent dividers>
          {loadingResponders ? (
            <Box display="flex" justifyContent="center" p={3}>
              <CircularProgress />
            </Box>
          ) : responders.length === 0 ? (
            <Typography variant="body1">No responders found for this survey.</Typography>
          ) : (
            <List>
              {responders.map((responder, index) => (
                <React.Fragment key={responder.id}>
                  <ListItem
                    button
                    onClick={() => handleViewUserAnswers(responder)}
                  >
                    <ListItemAvatar>
                      <Avatar>{getAvatarLetter(responder)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={responder.name || responder.email || `User ${responder.id}`}
                      secondary={responder.completedAt ? `Completed ${formatDate(responder.completedAt)}` : 'In progress'}
                    />
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewUserAnswers(responder);
                      }}
                    >
                      View Answers
                    </Button>
                  </ListItem>
                  {index < responders.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRespondersDialog}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* User Answers Dialog */}
      <Dialog
        open={openAnswersDialog}
        onClose={handleCloseAnswersDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedResponder ? `Answers from ${selectedResponder.name || selectedResponder.email || `User ${selectedResponder.id}`}` : 'User Answers'}
        </DialogTitle>
        <DialogContent dividers>
          {loadingAnswers ? (
            <Box display="flex" justifyContent="center" p={3}>
              <CircularProgress />
            </Box>
          ) : userAnswers.length === 0 ? (
            <Typography variant="body1">No answers found for this user.</Typography>
          ) : (
            <Box>
              {userAnswers.map((answer, index) => (
                <Card key={answer.id || index} variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" component="div" gutterBottom>
                      Question: {answer.question.questionText}
                    </Typography>
                    <Typography color="text.secondary" gutterBottom>
                      Type: {answer.question.type === 'multiple_choice' ? 'Multiple Choice' : 'Text'}
                    </Typography>
                    <Typography variant="body1" component="div" sx={{ mt: 2 }}>
                      <strong>Answer:</strong> {answer.answerText || answer.option?.optionText || 'No answer provided'}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAnswersDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SurveyDetails; 