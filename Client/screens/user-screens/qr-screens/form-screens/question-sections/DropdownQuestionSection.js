import { useState, useEffect } from "react";
import CustomSelectBox from "../../../../../components/inputs/CustomSelectBox";

export default function DropdownQuestionSection({question, onOptionSelect}){
    const [selectedOption, setSelectedOption] = useState(question.defaultAnswer || null);

    const formattedOptions = question.options.map(option => ({
        value: option.id.toString(),
        label: option.optionText
    }));

    const handleOptionSelect = (value) => {
        setSelectedOption(value);
        if (onOptionSelect) {
            onOptionSelect(value);
        }
    };

    return(
        <CustomSelectBox
            data={formattedOptions}
            value={selectedOption}
            onChange={handleOptionSelect}
            placeholder="Seçiniz"
        />
    )
}
