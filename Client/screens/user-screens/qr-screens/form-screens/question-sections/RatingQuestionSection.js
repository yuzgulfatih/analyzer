import RatingSlider from "../../../../../components/utils/RatingSlider";

export default function RatingQuestionSection({question, onRatingChange}){
   console.log(question);

   const handleRatingChange = (value) => {
        if (onRatingChange) {
            onRatingChange(value);
        }
   }

    return(
      <RatingSlider
        value={question.defaultAnswer}
        onValueChange={handleRatingChange}
      />    
    )
}
