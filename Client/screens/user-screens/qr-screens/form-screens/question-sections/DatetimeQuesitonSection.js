import { View, TouchableOpacity } from "react-native";
import { useState } from "react";
import { Calendar } from "../../../../../components/cards/Calender";
import { CalendarIcon } from "../../../../../Icons";
import GradientText from "../../../../../components/texts/GradientText";
import { colors } from "../../../../../styles/theme/colors";
import { spacing } from "../../../../../styles/theme/spacing";

export default function DatetimeQuesitonSection({question, onDateChange}){
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(question.defaultAnswer || "");

  const handleDateChange = (date) => {
    if (!date) return;
    
    const dateObj = new Date(date);
    const formattedDate = dateObj.toLocaleDateString('tr-TR');
    
    setSelectedDate(formattedDate);
    setShowCalendar(false);
    
    if (onDateChange) {
      onDateChange({
        questionId: question.id,
        answerText: formattedDate
      });
    }
  };

  return (
    <View>
      <TouchableOpacity 
        onPress={() => setShowCalendar(!showCalendar)}
        style={{ 
          flexDirection: 'row', 
          alignItems: 'center', 
          gap: 8,
          padding: spacing.sm,
          marginLeft: spacing.horizontal18,
        }}
      >
        <CalendarIcon />
        <GradientText text={selectedDate || "Tarih Seçiniz"}  firstColor={colors.gray} secondColor={colors.gray}/>
      </TouchableOpacity>

      {showCalendar && (
        <View style={{ marginTop: spacing.sm }}>
          <Calendar
            question={selectedDate}
            onQuestionChange={(date) => {
              console.log("Selected date:", date); // Debug için
              handleDateChange(date);
            }}
          />
        </View>
      )}
    </View>
  )
}