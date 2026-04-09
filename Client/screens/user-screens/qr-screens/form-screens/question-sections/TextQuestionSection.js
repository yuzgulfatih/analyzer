import { View } from "react-native";
import { useState, useEffect } from "react";
import GradientText from "../../../../../components/texts/GradientText";
import { colors } from "../../../../../styles/theme/colors";
import { spacing } from "../../../../../styles/theme/spacing";
import CustomSelectBox from "../../../../../components/inputs/CustomSelectBox";
import CustomNoneRightBorderTextInput from "../../../../../components/inputs/CustomNoneRightBorderTextInput";

export default function TextQuestionSection({question, onAnswerChange}){
    const [text, setText] = useState('');

    const handleTextChange = (newText) => {
        setText(newText);
        if (onAnswerChange) {
            onAnswerChange({
                questionId: question.id,
                answerText: newText
            });
        }
    };

    return(
      <CustomNoneRightBorderTextInput
        placeholderText={question.questionText}
        height={spacing.vertical120}
        value={text}
        setValue={handleTextChange}
      />
    )
}
