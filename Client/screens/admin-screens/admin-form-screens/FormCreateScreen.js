import { View, Text } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { colors } from "../../../styles/theme/colors";
import { useState } from "react";
import CustomNoneRightBorderTextInput from "../../../components/inputs/CustomNoneRightBorderTextInput";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import CustomSelectBox from "../../../components/inputs/CustomSelectBox";
import { LinearGradient } from "expo-linear-gradient";
import MultipleChoiceQuestionSection from "../../../components/sections/MultipleChoiceQuestionSection";
import TextQuestionSection from "../../../components/sections/TextQuestionSection";
import DropdownQuestionSection from "../../../components/sections/DropdownQuestionSection";
import RatingQuestionSection from "../../../components/sections/RatingQuestionSection";
import QuestionListSection from "../../../components/sections/QuestionListSection";
import { Calendar } from "../../../components/cards/Calender";
import { createBBA } from "../../../services/createSurvey";
import { Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function FormCreateScreen() {
  const [formTitle, setFormTitle] = useState("");
  const [questionCount, setQuestionCount] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedValues, setSelectedValues] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null);

  const [questionTexts, setQuestionTexts] = useState({});
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState({});
  const [dropdownOptions, setDropdownOptions] = useState({});
  const [ratingValues, setRatingValues] = useState({});
  const [defaultOptionIndices, setDefaultOptionIndices] = useState({});

  const [questions, setQuestions] = useState([]);

  const options = [
    { label: "Multiple Choice", value: "multiple_choice", id: "1" },
    { label: "Dropdown", value: "dropdown", id: "2" },
    { label: "Text", value: "text", id: "3" },
    { label: "Date-Time", value: "text_datetime", id: "4" },
    { label: "Rating", value: "text_rating", id: "5" },
  ];

  const totalSteps = questionCount ? parseInt(questionCount) + 1 : 1;
  const widthPercentage = (currentStep / totalSteps) * 100;

  const handleQuestionTextChange = (text) => {
    setQuestionTexts((prev) => ({
      ...prev,
      [currentStep]: text,
    }));
  };

  const handleMultipleChoiceOptionsChange = (options) => {
    setMultipleChoiceOptions((prev) => ({
      ...prev,
      [currentStep]: options,
    }));
  };

  const handleDropdownOptionsChange = (options) => {
    setDropdownOptions((prev) => ({
      ...prev,
      [currentStep]: options,
    }));
  };

  const handleDefaultOptionChange = (index) => {
    const currentType = selectedValues[currentStep];
    if (currentType === "multiple_choice" || currentType === "dropdown") {
      setDefaultOptionIndices(prev => {
        const newIndices = { ...prev };
        newIndices[currentStep] = index;
        return newIndices;
      });
    }
  };

  const handleRatingValueChange = (value) => {
    setRatingValues((prev) => ({
      ...prev,
      [currentStep]: value,
    }));
  };

  const handleNextStep = () => {
    if (currentStep === 0) {
      if (!formTitle.trim()) {
        Alert.alert("Hata", "Lütfen form başlığını giriniz");
        return;
      }
      if (!questionCount.trim()) {
        Alert.alert("Hata", "Lütfen soru sayısını giriniz");
        return;
      }
      if (isNaN(questionCount) || parseInt(questionCount) <= 0) {
        Alert.alert("Hata", "Lütfen geçerli bir soru sayısı giriniz");
        return;
      }
      setCurrentStep(1);
      return;
    }

    if (currentStep < totalSteps) {
      const questionType = selectedValues[currentStep];
      const questionText = questionTexts[currentStep] || "";

      // Çoktan seçmeli sorular için 4 şık zorunluluğu kontrolü
      if (questionType === "multiple_choice") {
        const currentOptions = multipleChoiceOptions[currentStep] || [];
        if (currentOptions.length !== 4) {
          Alert.alert("Hata", "Çoktan seçmeli sorular için tam olarak 4 seçenek gereklidir.");
          return;
        }
        
        // Boş şık kontrolü
        const hasEmptyOption = currentOptions.some(option => !option.trim());
        if (hasEmptyOption) {
          Alert.alert("Hata", "Lütfen tüm şıkları doldurun.");
          return;
        }
      }

      // Mevcut soruyu güncelle
      const updatedQuestion = {
        id: currentStep.toString(),
        type: questionType === "multiple_choice" || questionType === "dropdown" ? "multiple_choice" : "text",
        questionText: questionText,
        originalType: questionType
      };

      // Soru tipine göre verileri ayarla
      if (questionType === "multiple_choice") {
        updatedQuestion.options = multipleChoiceOptions[currentStep] || [];
        updatedQuestion.defaultAnswer = defaultOptionIndices[currentStep]?.toString() || "0";
      } else if (questionType === "dropdown") {
        updatedQuestion.options = dropdownOptions[currentStep] || [];
        updatedQuestion.defaultAnswer = defaultOptionIndices[currentStep]?.toString() || "0";
      } else if (questionType === "text") {
        updatedQuestion.defaultAnswer = "";
      } else if (questionType === "text_datetime") {
        updatedQuestion.defaultAnswer = new Date().toISOString();
      } else if (questionType === "text_rating") {
        updatedQuestion.defaultAnswer = ratingValues[currentStep]?.toString() || "3";
      }

      // Soruları güncelle
      setQuestions(prev => {
        const newQuestions = [...prev];
        newQuestions[currentStep - 1] = updatedQuestion;
        return newQuestions;
      });

      // Sonraki adıma geç
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      const prevQuestion = questions[currentStep - 1];
      if (prevQuestion) {
        // Önceki sorunun verilerini yükle
        const newSelectedValues = { ...selectedValues };
        newSelectedValues[currentStep] = prevQuestion.originalType;
        setSelectedValues(newSelectedValues);

        // Soru metnini yükle
        setQuestionTexts(prev => ({
          ...prev,
          [currentStep]: prevQuestion.questionText
        }));

        // Soru tipine göre diğer verileri yükle
        if (prevQuestion.originalType === "multiple_choice") {
          setMultipleChoiceOptions(prev => ({
            ...prev,
            [currentStep]: prevQuestion.options || []
          }));
          setDefaultOptionIndices(prev => ({
            ...prev,
            [currentStep]: parseInt(prevQuestion.defaultAnswer) || 0
          }));
          // Dropdown verilerini temizle
          setDropdownOptions(prev => ({
            ...prev,
            [currentStep]: []
          }));
        } else if (prevQuestion.originalType === "dropdown") {
          setDropdownOptions(prev => ({
            ...prev,
            [currentStep]: prevQuestion.options || []
          }));
          setDefaultOptionIndices(prev => ({
            ...prev,
            [currentStep]: parseInt(prevQuestion.defaultAnswer) || 0
          }));
          // Multiple choice verilerini temizle
          setMultipleChoiceOptions(prev => ({
            ...prev,
            [currentStep]: []
          }));
        } else if (prevQuestion.originalType === "text_rating") {
          setRatingValues(prev => ({
            ...prev,
            [currentStep]: parseInt(prevQuestion.defaultAnswer) || 5
          }));
        }
      }

      // Adımı değiştir
      setCurrentStep(currentStep - 1);
    }
  };

  const handleEditQuestion = (index) => {
    setIsEditing(true);
    setEditingQuestionIndex(index);
    setCurrentStep(index + 1);
    
    const question = questions[index];
    if (question) {
      const newSelectedValues = { ...selectedValues };
      newSelectedValues[index + 1] = question.originalType;
      setSelectedValues(newSelectedValues);

      setQuestionTexts(prev => ({ ...prev, [index + 1]: question.questionText }));
      
      if (question.originalType === "multiple_choice") {
        setMultipleChoiceOptions(prev => ({ ...prev, [index + 1]: question.options }));
        setDefaultOptionIndices(prev => ({ ...prev, [index + 1]: parseInt(question.defaultAnswer) }));
        setDropdownOptions(prev => ({ ...prev, [index + 1]: [] }));
      } else if (question.originalType === "dropdown") {
        setDropdownOptions(prev => ({ ...prev, [index + 1]: question.options }));
        setDefaultOptionIndices(prev => ({ ...prev, [index + 1]: parseInt(question.defaultAnswer) }));
        setMultipleChoiceOptions(prev => ({ ...prev, [index + 1]: [] }));
      } else if (question.originalType === "text_rating") {
        setRatingValues(prev => ({ ...prev, [index + 1]: parseInt(question.defaultAnswer) }));
      }
    }
  };

  const handleSubmit = async () => {
    if (!formTitle.trim()) {
      Alert.alert("Hata", "Lütfen form başlığını giriniz");
      return;
    }

    if (questions.length === 0) {
      Alert.alert("Hata", "Lütfen en az bir soru ekleyiniz");
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedQuestions = questions.map(question => ({
        type: question.originalType,
        questionText: question.questionText,
        defaultAnswer: question.defaultAnswer,
        options: question.originalType === "multiple_choice" || question.originalType === "dropdown" ? question.options : undefined
      }));

      console.log(formattedQuestions, formTitle);
      await createBBA(formattedQuestions, formTitle);
      Alert.alert("Başarılı", "Form başarıyla oluşturuldu", [
        {
          text: "Tamam",
          onPress: () => {
            navigation.navigate("AdminFormScreen");
          }
        }
      ]);
      // Form başarıyla oluşturulduktan sonra formu sıfırla
      setFormTitle("");
      setQuestionCount("");
      setCurrentStep(0);
      setSelectedValues({});
      setQuestionTexts({});
      setMultipleChoiceOptions({});
      setDropdownOptions({});
      setRatingValues({});
      setDefaultOptionIndices({});
      setQuestions([]);
      setIsEditing(false);
      setEditingQuestionIndex(null);
    } catch (error) {
      Alert.alert("Hata", "Form oluşturulurken bir hata oluştu: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectChange = (index, value) => {
    setSelectedValues((prevValues) => ({
      ...prevValues,
      [index]: value,
    }));
  };

  const renderCurrentQuestionSection = () => {
    const currentValue = selectedValues[currentStep];
    if (!currentValue) return null;

    const currentQuestion = questions[currentStep - 1];
    const questionText = questionTexts[currentStep] || currentQuestion?.questionText || "";

    if (currentQuestion && currentQuestion.originalType !== currentValue) {
      const newSelectedValues = { ...selectedValues };
      newSelectedValues[currentStep] = currentQuestion.originalType;
      setSelectedValues(newSelectedValues);
      return null;
    }

    switch (currentValue) {
      case "multiple_choice":
        return (
          <MultipleChoiceQuestionSection
            question={questionText}
            onQuestionChange={handleQuestionTextChange}
            options={multipleChoiceOptions[currentStep] || []}
            onOptionsChange={handleMultipleChoiceOptionsChange}
            onDefaultOptionChange={handleDefaultOptionChange}
            defaultOption={defaultOptionIndices[currentStep] || 0}
          />
        );
      case "dropdown":
        return (
          <DropdownQuestionSection
            question={questionText}
            onQuestionChange={handleQuestionTextChange}
            options={dropdownOptions[currentStep] || []}
            onOptionsChange={handleDropdownOptionsChange}
            onDefaultOptionChange={handleDefaultOptionChange}
            defaultOption={defaultOptionIndices[currentStep] || 0}
          />
        );
      case "text":
        return (
          <TextQuestionSection
            question={questionText}
            onQuestionChange={handleQuestionTextChange}
          />
        );
      case "text_datetime":
        return <Calendar 
          question={questionText}
          onQuestionChange={handleQuestionTextChange}
          isQuestionMode={true}
        />;
      case "text_rating":
        return (
          <RatingQuestionSection
            question={questionText}
            onQuestionChange={handleQuestionTextChange}
            value={ratingValues[currentStep] || 5}
            onValueChange={handleRatingValueChange}
          />
        );
      default:
        return null;
    }
  };

  const navigation = useNavigation();

  return (
    <MainPage header={<PageHeader title={"Form"} />}>
      <View
        style={{
          width: spacing.horizontal382,
          position: "relative",
          flex: 1,
        }}
      >
        <View
          style={{
            height: spacing.vertical5,
            borderRadius: 12,
            backgroundColor: colors.lightGray,
            width: "100%",
            marginTop: spacing.veritical44,
          }}
        >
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
        </View>
        {currentStep === 0 ? (
          <View style={{ marginTop: spacing.vertical28 }}>
            <CustomNoneRightBorderTextInput
              value={formTitle}
              setValue={setFormTitle}
              placeholderText="Form başlığı"
              placeholderTextColor={colors.black}
              marginTop={spacing.vertical20}
              width={spacing.horizontal382}
              height={spacing.vertical52}
              multiline={false}
              label={"Form başlığını giriniz:"}
            />
            <CustomNoneRightBorderTextInput
              value={questionCount}
              setValue={setQuestionCount}
              placeholderText="Soru sayısı"
              placeholderTextColor={colors.black}
              marginTop={spacing.vertical20}
              width={spacing.horizontal382}
              height={spacing.vertical52}
              multiline={false}
              label={"Kaç soru oluşturmak istiyorsunuz?"}
              keyboardType="numeric"
            />
          </View>
        ) : (
          <View style={{ marginTop: spacing.vertical28 }}>
            {currentStep < totalSteps && (
              <CustomSelectBox
                data={options}
                value={selectedValues[currentStep] || null}
                onChange={(value) => handleSelectChange(currentStep, value)}
                label={`${currentStep}. sorunun tipini seçiniz `}
                placeholder="Bir seçenek seçin"
                error={
                  selectedValues[currentStep] === null
                    ? "Lütfen bir seçim yapın"
                    : null
                }
                containerStyle={{ marginBottom: 10 }}
                disabled={false}
              />
            )}

            {renderCurrentQuestionSection()}

            {currentStep === totalSteps && (
              <QuestionListSection 
                questions={questions} 
                onEditQuestion={handleEditQuestion}
              />
            )}
          </View>
        )}

        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'space-between',
          position: 'absolute',
          bottom: spacing.vertical72,
          width: '100%'
        }}>
          {currentStep > 0 && (
            <NoneBorderRightTopButton
              text="Geri"
              textColor={colors.white}
              width="48%"
              onPress={handlePreviousStep}
              disabled={isSubmitting}
            />
          )}
          <NoneBorderRightTopButton
            text={currentStep === totalSteps ? "Kaydet" : "İleri"}
            textColor={colors.white}
            width={currentStep === 0 ? "100%" : "48%"}
            onPress={handleNextStep}
            disabled={isSubmitting}
          />
        </View>
      </View>
    </MainPage>
  );
}
