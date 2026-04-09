import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Text,
  Modal,
  Alert,
  FlatList
} from "react-native";
import { colors } from "../../../styles/theme/colors";
import { spacing } from "../../../styles/theme/spacing";
import { typography } from "../../../styles/theme/typography";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import SmallText from "../../../components/texts/SmallText";
import useUpdateSurveyTitle from "../../../hooks/useUpdateSurveyTitle";
import useUpdateSurveyQuestion from "../../../hooks/useUpdateSurveyQuestion";
import { PlusIcon, DropBox, Edit } from "../../../Icons";
import RatingSlider from "../../../components/utils/RatingSlider";
import SurveyService from "../../../services/SurveyService";

export default function UpdateSurveyScreen({ route, navigation }) {
  const { item: initialSurvey } = route.params;
  const [survey, setSurvey] = useState(initialSurvey);
  const [questions, setQuestions] = useState(initialSurvey.questions || []);
  const [loading, setLoading] = useState(!initialSurvey.questions);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("text");
  const [options, setOptions] = useState([]);
  const [newOption, setNewOption] = useState("");
  const [defaultAnswer, setDefaultAnswer] = useState("");
  const [editingOptionId, setEditingOptionId] = useState(null);
  const [editingOptionText, setEditingOptionText] = useState("");

  useEffect(() => {
    if (!initialSurvey.questions) {
      setLoading(true);
      SurveyService.getSurveyById(initialSurvey.id, true).then((data) => {
        setSurvey(data);
        setQuestions(data.questions || []);
        setLoading(false);
      });
    }
  }, [initialSurvey]);

  const { updateSurveyTitle, loading: titleLoading } = useUpdateSurveyTitle();
  const { updateSurveyQuestion, loading: questionLoading } = useUpdateSurveyQuestion();

  const handleUpdateTitle = async () => {
    if (survey.title.trim() === "") return;
    const success = await updateSurveyTitle(survey.id, survey.title);
    if (success) {
      // Title updated successfully
    }
  };

  const openQuestionModal = (question) => {
    setCurrentQuestion(question);
    setQuestionText(question.questionText);
    setQuestionType(question.type);
    
    // Şıkları kontrol et ve doğru biçimde ayarla
    if (question.options && Array.isArray(question.options)) {
      console.log("Modal açılırken şıklar:", JSON.stringify(question.options));
      setOptions(question.options);
      
      // Multiple choice için tam 4 şık olmasını sağla
      if (question.type === "multiple_choice") {
        const currentOptions = [...question.options];
        
        // Şık sayısı 4'ten az ise boş şıklar ekle
        if (currentOptions.length < 4) {
          for (let i = currentOptions.length; i < 4; i++) {
            currentOptions.push({
              id: -Date.now() - i, // Benzersiz geçici ID
              optionText: `Seçenek ${i+1}`,
              createDate: new Date().toISOString()
            });
          }
        }
        // Şık sayısı 4'ten fazla ise ilk 4'ünü al
        else if (currentOptions.length > 4) {
          currentOptions.splice(4);
        }
        
        setOptions(currentOptions);
      }
    } else {
      if (question.type === "multiple_choice") {
        // Multiple choice için tam 4 şık oluştur
        const defaultOptions = [];
        for (let i = 0; i < 4; i++) {
          defaultOptions.push({
            id: -Date.now() - i, // Benzersiz geçici ID
            optionText: `Seçenek ${i+1}`,
            createDate: new Date().toISOString()
          });
        }
        setOptions(defaultOptions);
      } else {
        setOptions([]);
      }
    }
    
    setDefaultAnswer(question.defaultAnswer || "");
    setModalVisible(true);
  };

  const handleUpdateQuestion = async () => {
    if (questionText.trim() === "") {
      Alert.alert("Hata", "Soru metni boş olamaz.");
      return;
    }
    
    // Multiple choice soruları için 4 şık kontrolü
    if (questionType === "multiple_choice" && options.length !== 4) {
      Alert.alert("Hata", "Çoktan seçmeli sorular için tam olarak 4 seçenek gereklidir.");
      return;
    }
    
    try {
      // Şıkları API için doğru formata getir - sadece metin değerlerini gönder
      const formattedOptions = options.map(option => 
        typeof option === 'string' ? option : option.optionText
      );
      
      // ID'leri de içeren tam şık objeleri (API tarafında kullanılabilir)
      const optionsWithIds = options.map(option => {
        if (typeof option === 'string') {
          return { optionText: option }; // String şıklar için obje oluştur (ID yok)
        }
        // Zaten obje olanlar için ID'yi koru
        return {
          id: option.id,
          optionText: option.optionText,
          // Diğer özellikler varsa onları da ekle
          ...(option.createDate && { createDate: option.createDate })
        };
      });
      
      console.log("API'ye gönderilecek şıklar:", formattedOptions);
      console.log("ID'lerle birlikte şıklar:", optionsWithIds);
      
      const questionData = {
        questionText,
        type: questionType,
        defaultAnswer: defaultAnswer || null,
        options: formattedOptions,
        optionsWithIds: optionsWithIds // ID'leri de içeren tam şık objeleri
      };

      // Rating türü için değeri sayısal olarak gönder
      if (questionType === "text_rating" && defaultAnswer) {
        questionData.defaultAnswer = defaultAnswer.toString();
      }

      // API çağrısını yap
      const result = await updateSurveyQuestion(currentQuestion.id, questionData);
      
      if (result.success) {
        // API'den dönen güncel soru verisini kontrol et
        const apiResponse = result.data;
        console.log("API yanıtı:", apiResponse);
        
        // API'den dönen soru verisini kullanarak soruyu güncelle
        // ID'lerin korunmasına özel önem ver
        const updatedQuestions = questions.map(q => {
          if (q.id === currentQuestion.id) {
            // Güncellenmiş soruyu oluştur
            const updatedQuestion = {
              ...q, // Orijinal sorunun tüm özelliklerini koru
              questionText: questionText, // Yeni soru metni
              defaultAnswer: defaultAnswer, // Yeni varsayılan cevap
            };
            
            // Şıkları işle: Önce mevcut şıklara bir ID-metin haritası oluştur
            const optionIdMap = {};
            options.forEach(option => {
              if (typeof option !== 'string' && option.id) {
                optionIdMap[option.id] = option;
              }
            });
            
            // API'den şıklar döndüyse, onları kullan ama mevcut ID'leri koru
            if (apiResponse && apiResponse.options && Array.isArray(apiResponse.options)) {
              // API'den dönen şıkları işle, gerekirse ID'leri koru
              updatedQuestion.options = apiResponse.options.map((apiOption, index) => {
                // Eğer API'den dönen şık ID'ye sahipse ve bu ID yerel olan ile eşleşiyorsa
                if (apiOption.id && optionIdMap[apiOption.id]) {
                  // Orijinal option objesini kullan, sadece içeriği güncelle
                  return {
                    ...optionIdMap[apiOption.id],
                    optionText: apiOption.optionText || optionIdMap[apiOption.id].optionText
                  };
                }
                // Eşleşme yoksa, API'den dönen şık objesini kullan
                return apiOption;
              });
              
              console.log("API'den dönen şıklar işlendi, ID'ler korundu");
            } else {
              // API'den şık dönmediyse veya şıklar değişmediyse, mevcut şıkları koru
              updatedQuestion.options = options;
              console.log("Mevcut şıklar korunuyor");
            }
            
            return updatedQuestion;
          }
          return q;
        });
        
        // State'i güncelle
        setQuestions(updatedQuestions);
        setModalVisible(false);
        
        // Başarı mesajı artık hook'ta gösteriliyor
      } else {
        // Hata mesajı artık hook'ta gösteriliyor
      }
    } catch (error) {
      console.error("Güncelleme hatası:", error);
      // Hata mesajı artık hook'ta gösteriliyor
    }
  };

  const addOption = () => {
    if (newOption.trim() === "") {
      Alert.alert("Hata", "Boş seçenek eklenemez.");
      return;
    }
    
    // Multiple choice için şık sayısı kontrolü
    if (questionType === "multiple_choice" && options.length >= 4) {
      Alert.alert("Bilgi", "Çoktan seçmeli sorular için en fazla 4 seçenek eklenebilir.");
      return;
    }
    
    // Paylaşılan veri yapısına göre yeni şık oluştur
    // Backend'e gönderilecek id veya createDate olmadan, sadece UI için kullanılacak geçici bir şık
    const newOptionItem = {
      optionText: newOption,
      // UI için geçici id (negatif değerler kullan, backend ile çakışmayacak)
      id: -Date.now(), // Geçici id olarak timestamp'in negatifini kullan
      createDate: new Date().toISOString()
    };
    
    setOptions([...options, newOptionItem]);
    setNewOption("");
  };

  const removeOption = (optionId) => {
    try {
      // Multiple choice için şık sayısı kontrolü
      if (questionType === "multiple_choice" && options.length <= 4) {
        Alert.alert("Bilgi", "Çoktan seçmeli sorular için en az 4 seçenek bulunmalıdır.");
        return;
      }
      
      // Hata düzeltimi: option.id null veya undefined olabilir kontrolü ekledik
      const newOptions = options.filter(option => option && option.id !== optionId);
      setOptions(newOptions);
    } catch (error) {
      console.error("Seçenek silme hatası:", error);
      Alert.alert("Hata", "Seçenek silinirken bir hata oluştu: " + (error.message || "Bilinmeyen hata"));
    }
  };

  // Şıklar için optionText değerini getiren yardımcı fonksiyon
  const getOptionText = (option) => {
    if (!option) return '';
    
    return typeof option === 'string' ? option : option.optionText || '';
  };

  const startEditOption = (option) => {
    setEditingOptionId(option.id);
    setEditingOptionText(getOptionText(option));
  };

  const saveEditOption = () => {
    if (editingOptionText.trim() === "") {
      Alert.alert("Hata", "Seçenek metni boş olamaz.");
      return;
    }

    const updatedOptions = options.map(option => {
      if (option.id === editingOptionId) {
        return {
          ...option,
          optionText: editingOptionText
        };
      }
      return option;
    });

    setOptions(updatedOptions);
    setEditingOptionId(null);
    setEditingOptionText("");
  };

  const cancelEditOption = () => {
    setEditingOptionId(null);
    setEditingOptionText("");
  };

  const header = <PageHeader title="Anketi Düzenle" />;

  return (
    <MainPage header={header}>
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Yükleniyor...</Text>
        </View>
      ) : (
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <SmallText
            text="Anket Başlığı"
            color={colors.black}
            fontWeight={typography.fontWeight.semibold}
          />
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={survey.title}
              onChangeText={(text) => setSurvey({ ...survey, title: text })}
              placeholder="Anket başlığını girin"
              placeholderTextColor={colors.gray}
            />
            <TouchableOpacity 
              style={styles.updateButton} 
              onPress={handleUpdateTitle}
              disabled={titleLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.updateButtonText}>Güncelle</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          
          {questions.map((question, index) => (
            <View key={question.id} style={styles.questionItem}>
              <View style={styles.questionInfo}>
                <Text style={styles.questionText}>{question.questionText}</Text>
                <Text style={styles.questionType}>
                  {question.type === "text" ? "Metin" : 
                   question.type === "text_rating" ? "Derecelendirme" : 
                   "Çoktan Seçmeli"}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => openQuestionModal(question)}
              >
                <Edit width={20} height={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
      )}

      {/* Question Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Soruyu Düzenle</Text>
            
            <Text style={styles.label}>Soru Metni</Text>
            <TextInput
              style={styles.modalInput}
              value={questionText}
              onChangeText={setQuestionText}
              placeholder="Soru metnini girin"
              placeholderTextColor={colors.gray}
            />
            
            {questionType === "multiple_choice" && (
              <>
                <Text style={styles.label}>Seçenekler</Text>
                {Array.isArray(options) && options.length > 0 ? (
                  <FlatList
                    data={options}
                    keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
                    renderItem={({ item }) => (
                      <View style={styles.optionItem}>
                        {editingOptionId === item.id ? (
                          // Düzenleme modu
                          <View style={styles.optionEditContainer}>
                            <TextInput
                              style={styles.optionEditInput}
                              value={editingOptionText}
                              onChangeText={setEditingOptionText}
                              autoFocus
                            />
                            <View style={styles.optionEditButtons}>
                              <TouchableOpacity
                                style={styles.optionEditButton}
                                onPress={cancelEditOption}
                              >
                                <Text style={styles.optionEditButtonTextCancel}>İptal</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[styles.optionEditButton, styles.optionSaveButton]}
                                onPress={saveEditOption}
                              >
                                <Text style={styles.optionEditButtonTextSave}>Kaydet</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ) : (
                          // Görüntüleme modu
                          <>
                            <TouchableOpacity 
                              style={styles.optionTextContainer}
                              onPress={() => startEditOption(item)}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.optionText}>
                                {getOptionText(item)}
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={styles.deleteButton}
                              onPress={() => removeOption(item.id)}
                              activeOpacity={0.7}
                            >
                              <DropBox width={20} height={20} color="#FF3B30" />
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    )}
                    scrollEnabled={true}
                    nestedScrollEnabled={true}
                    style={styles.optionsList}
                    showsVerticalScrollIndicator={false}
                    maxHeight={200}
                  />
                ) : (
                  <Text style={styles.noOptionsText}>Henüz seçenek eklenmemiş</Text>
                )}
                
                <View style={styles.addOptionContainer}>
                  <TextInput
                    style={styles.optionInput}
                    value={newOption}
                    onChangeText={setNewOption}
                    placeholder="Yeni seçenek ekle"
                    placeholderTextColor={colors.gray}
                  />
                  <TouchableOpacity 
                    style={styles.addButton} 
                    onPress={addOption}
                    activeOpacity={0.8}
                  >
                    <PlusIcon color={colors.white} />
                  </TouchableOpacity>
                </View>
              </>
            )}
            
            {questionType === "text_rating" && (
              <>
                <Text style={styles.label}>Derecelendirme</Text>
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingValue}>{defaultAnswer || "5"}</Text>
                  <RatingSlider 
                    value={parseInt(defaultAnswer) || 5} 
                    onValueChange={(value) => setDefaultAnswer(value.toString())}
                    minValue={0}
                    maxValue={10}
                  />
                </View>
              </>
            )}
            
            {questionType !== "text_rating" && (
              <>
                <Text style={styles.label}>Varsayılan Cevap (Opsiyonel)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={defaultAnswer}
                  onChangeText={setDefaultAnswer}
                  placeholder="Varsayılan cevabı girin"
                  placeholderTextColor={colors.gray}
                  keyboardType={questionType === "multiple_choice" ? "numeric" : "default"}
                />
              </>
            )}
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdateQuestion}
                disabled={questionLoading}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </MainPage>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    width: "100%",
  },
  scrollViewContent: {
    paddingHorizontal: spacing.horizontalLarge,
    paddingVertical: spacing.verticalLarge,
    paddingBottom: spacing.verticalXXLarge,
  },
  section: {
    marginBottom: spacing.verticalXLarge,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.verticalMedium,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: spacing.horizontalMedium,
    marginRight: spacing.horizontalMedium,
    color: colors.black,
    fontSize: typography.fontSize.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  updateButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: spacing.verticalSmall,
    paddingHorizontal: spacing.horizontalMedium,
    justifyContent: "center",
    alignItems: "center",
    height: 50,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  updateButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  questionItem: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.horizontalMedium,
    marginTop: spacing.verticalMedium,
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  questionInfo: {
    flex: 1,
    paddingVertical: 8,
  },
  questionText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.black,
    marginBottom: 6,
  },
  questionType: {
    fontSize: typography.fontSize.xxs,
    color: colors.gray,
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  editButton: {
    padding: 10,
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: spacing.horizontalLarge,
    maxHeight: "90%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.black,
    marginBottom: spacing.verticalLarge,
    textAlign: "center",
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.black,
    marginBottom: spacing.verticalSmall,
    marginTop: spacing.verticalMedium,
  },
  modalInput: {
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
    padding: spacing.horizontalMedium,
    height: 50,
    color: colors.black,
    fontSize: typography.fontSize.sm,
    borderWidth: 1,
    borderColor: '#e9e3fe',
  },
  optionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: spacing.horizontalMedium,
    paddingVertical: spacing.verticalMedium,
    marginBottom: spacing.verticalSmall,
    borderWidth: 1,
    borderColor: '#e9e3fe',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  optionText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.black,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 12,
  },
  noOptionsText: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: spacing.verticalMedium,
    padding: spacing.verticalMedium,
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
  },
  optionsList: {
    width: '100%',
    marginBottom: spacing.verticalMedium,
    maxHeight: 200,
    borderWidth: 0,
    borderRadius: 12,
    paddingTop: spacing.verticalSmall,
  },
  addOptionContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.verticalSmall,
  },
  optionInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.horizontalMedium,
    height: 50,
    marginRight: spacing.horizontalSmall,
    borderWidth: 1,
    borderColor: '#e9e3fe',
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.verticalXLarge,
  },
  modalButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
    marginRight: spacing.horizontalSmall,
  },
  saveButton: {
    backgroundColor: colors.primary,
    marginLeft: spacing.horizontalSmall,
  },
  buttonText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  optionTextContainer: {
    flex: 1,
    paddingVertical: 5,
  },
  optionEditContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  optionEditInput: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    backgroundColor: colors.white,
    color: colors.black,
  },
  optionEditButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  optionEditButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginLeft: 8,
  },
  optionSaveButton: {
    backgroundColor: colors.primary,
  },
  optionEditButtonTextCancel: {
    color: colors.black,
    fontSize: typography.fontSize.xs,
  },
  optionEditButtonTextSave: {
    color: colors.white,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  ratingContainer: {
    marginVertical: spacing.verticalMedium,
    padding: spacing.horizontalMedium,
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9e3fe',
  },
  ratingValue: {
    textAlign: 'center',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.tertiary,
    marginBottom: spacing.verticalMedium,
  },
});
