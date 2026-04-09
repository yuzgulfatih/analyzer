import useFetchSurveyById from "../../../../hooks/useFetchSurveyById";
import { View, Text, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../../../../styles/theme/colors";
import { spacing } from "../../../../styles/theme/spacing";
import MainPage from "../../../../components/MainPage";
import PageHeader from "../../../../components/PageHeader";
import React from "react";
import NoneBorderRightTopButton from "../../../../components/buttons/NoneBorderRightTopButton";
import MediumTitle from "../../../../components/titles/MediumTitle";
import { FullRadioButton, RadioButton } from "../../../../Icons";
import MultipleChoiceQuestionSection from "./question-sections/MultipleChoiceQuestionSection";
import SmallTitle from "../../../../components/titles/SmallTitle";
import SmallText from "../../../../components/texts/SmallText";
import { typography } from "../../../../styles/theme/typography";
import DropdownQuestionSection from "./question-sections/DropdownQuestionSection";
import TextQuestionSection from "./question-sections/TextQuestionSection";
import DatetimeQuesitonSection from "./question-sections/DatetimeQuesitonSection";
import RatingQuestionSection from "./question-sections/RatingQuestionSection";
import LastSection from "./question-sections/LastSection";
import ConfirmationModal from "../../../../components/modals/ConfirmationModal";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { answerSurvey } from "../../../../services/createSurvey";

export default function AnswerTheQuestionScreen({ route }) {
  const navigation = useNavigation();
  const { id } = route.params;
  const { survey, loading, error } = useFetchSurveyById(id);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const fetchUserId = async () => {
      const userId = await AsyncStorage.getItem("userId");
      setUserId(userId);
    };
    fetchUserId();
  }, []);
  
  const totalSteps = survey?.questions?.length || 1;
  const widthPercentage = ((currentStep + 1) / totalSteps) * 100;

  const handleNextStep = () => {
    if (currentStep === totalSteps - 1) {
      setIsConfirmationVisible(true);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleCloseConfirmation = () => {
    setIsConfirmationVisible(false);
  };

  const handleSubmit = async () => {
    try {
      // Format answers for API
      const formattedAnswers = Object.values(answers);
      
      const payload = {
        userId: userId,
        surveyId: id,
        answers: formattedAnswers
      };

      console.log('Submitting answers:', payload);

      const response = await answerSurvey(payload);
      console.log(response, response);
      
      setIsSubmitted(true);
      setIsCompleted(true);
      setIsConfirmationVisible(false);
    } catch (error) {
      Alert.alert("Hata", "Anket gönderilirken bir hata oluştu.");
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setIsCompleted(false);
    }
  };

  const handleOptionSelect = (optionId) => {
    setSelectedOptions(prev => ({
      ...prev,
      [currentStep]: optionId
    }));
    
    const currentQuestion = survey?.questions[currentStep];
    
    setAnswers(prev => ({
      ...prev,
      [currentStep]: {
        questionId: currentQuestion.id,
        optionId: optionId
      }
    }));
  };

  const handleTextAnswer = (answer) => {
    setAnswers(prev => ({
      ...prev,
      [currentStep]: answer
    }));
  };

  const handleRatingAnswer = (rating) => {
    const currentQuestion = survey?.questions[currentStep];
    setAnswers(prev => ({
      ...prev,
      [currentStep]: {
        questionId: currentQuestion.id,
        answerText: rating.toString()
      }
    }));
  };

  const handleDateAnswer = (answer) => {
    setAnswers(prev => ({
      ...prev,
      [currentStep]: answer
    }));
  };

  const renderAnswerComponent = () => {
    const currentQuestion = survey?.questions[currentStep];
    if (!currentQuestion) return null;

    switch (currentQuestion.type) {
      case "multiple_choice":
        return (
          <MultipleChoiceQuestionSection
            question={currentQuestion.questionText}
            options={currentQuestion.options || []}
            defaultOption={selectedOptions[currentStep] ? 
              currentQuestion.options?.findIndex(opt => opt.id === selectedOptions[currentStep]) : 
              parseInt(currentQuestion.defaultAnswer) || 0}
            onDefaultOptionChange={(index) => {
              const optionId = currentQuestion.options[index]?.id;
              if (optionId) {
                handleOptionSelect(optionId);
              }
            }}
            isAnswerMode={true}
          />
        );
      
      case "text":
        return (
          <TextQuestionSection
            question={currentQuestion}
            onAnswerChange={handleTextAnswer}
          />
        );
      
      case "text_datetime":
        return (
          <DatetimeQuesitonSection
            question={currentQuestion}
            onDateChange={handleDateAnswer}
          />
        );
      
      case "text_rating":
        return (
          <RatingQuestionSection
            question={currentQuestion}
            onRatingChange={handleRatingAnswer}
          />
        );

      case "dropdown":
        return (
         <DropdownQuestionSection
          question={currentQuestion}
          onOptionSelect={handleOptionSelect}
          />
        );
      
      default:
        return null;
    }
  };

  const renderSummary = () => {
    if (isSubmitted) {
      return <LastSection />;
    }
    
    return (
      <View style={styles.summaryContainer}>
        <SmallTitle
          title="Anket Özeti"
          color={colors.lightBlack}
          marginTop={spacing.vertical40}
        />
        {survey?.questions.map((question, index) => (
          <View key={question.id} style={styles.summaryItem}>
            <Text style={styles.summaryQuestion}>{question.questionText}</Text>
            <Text style={styles.summaryAnswer}>
              {answers[index]?.answer || 'Cevaplanmadı'}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const handleClose = () => {
    navigation.navigate("UserMainScreen");
  };

  if (loading) {
    return (
      <MainPage header={<PageHeader title={"Form"} />}>
        <View style={styles.loadingContainer}>
          <Text>Yükleniyor...</Text>
        </View>
      </MainPage>
    );
  }

  if (error) {
    return (
      <MainPage header={<PageHeader title={"Form"} />}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Hata: {error.message}</Text>
        </View>
      </MainPage>
    );
  }

  return (
    <MainPage header={<PageHeader title={"Form"} />}>
      <View
        style={{
          width: spacing.horizontal382,
          position: "relative",
          flex: 1,
        }}
      >
        <MediumTitle
          title={survey?.title}
          color={colors.lightBlack}
          marginTop={spacing.veritical44}
          width={spacing.horizontal250}
          height={spacing.vertical30}
          marginLeft={spacing.horizontal65}
          marginRight={spacing.horizontal65}
          marginBottom={spacing.vertical40}
        />
        <View
          style={{
            height: spacing.vertical5,
            borderRadius: 12,
            backgroundColor: colors.lightGray,
            width: "100%",
            overflow: 'hidden',
          }}
        >
          {widthPercentage > 0 && (
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                width: `${widthPercentage}%`,
                height: "100%",
                borderRadius: 12,
              }}
            />
          )}
        </View>
        <View style={{ }}>
          {!isCompleted ? (
            <>
              <SmallText
                text={survey?.questions[currentStep]?.questionText}
                color={colors.lightBlack}
                marginTop={spacing.vertical40}
                marginBottom={spacing.vertical20}
                marginLeft={spacing.horizontalSmall}
                marginRight={spacing.horizontal24}
                textAlign="left"
                fontWeight={typography.fontWeight.medium}
                fontSize={typography.fontSize.md}

              />
              {renderAnswerComponent()}
            </>
          ) : (
            renderSummary()
          )}
        </View>

        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'space-between',
          position: 'absolute',
          bottom: spacing.vertical72,
          width: '100%'
        }}>
          {isCompleted ? (
            <NoneBorderRightTopButton
              text="Anasayfa"
              textColor={colors.white}
              width="100%"
              onPress={handleClose}
            />
          ) : (
            <>
              {currentStep > 0 && (
                <NoneBorderRightTopButton
                  text="Geri"
                  textColor={colors.white}
                  width="48%"
                  onPress={handlePreviousStep}
                />
              )}
              <NoneBorderRightTopButton
                text="İleri"
                textColor={colors.white}
                width={currentStep === 0 ? "100%" : "48%"}
                onPress={handleNextStep}
              />
            </>
          )}
        </View>
      </View>
      {isConfirmationVisible && (
        <ConfirmationModal
          text="Anketi cevaplamak istediğinize emin misiniz?"
          onClose={handleCloseConfirmation}
          onPress={handleSubmit}
        />
      )}
    </MainPage>
  );
}

const styles = {
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.verticalMedium,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    marginBottom: spacing.verticalSmall,
  },
  selectedOptionContainer: {
    borderColor: colors.primary,
    backgroundColor: colors.backgroundLight,
  },
  radioContainer: {
    marginRight: spacing.horizontalSmall,
  },
  optionText: {
    fontSize: 16,
    color: colors.black,
  },
  selectedOptionText: {
    color: colors.primary,
    fontWeight: '600',
  },
  answerText: {
    fontSize: 16,
    color: colors.black,
  },
  summaryContainer: {
    marginTop: spacing.verticalMedium,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: spacing.verticalLarge,
  },
  summaryItem: {
    marginBottom: spacing.verticalLarge,
    padding: spacing.verticalMedium,
    backgroundColor: colors.lightGray,
    borderRadius: 8,
  },
  summaryQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    marginBottom: spacing.verticalSmall,
  },
  summaryAnswer: {
    fontSize: 14,
    color: colors.gray,
  }
};
