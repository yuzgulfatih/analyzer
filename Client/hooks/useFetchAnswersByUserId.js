import { useState, useEffect } from "react";
import AnswerService from "../services/AnswerService";

const useFetchAnswersByUserId = (userId) => {
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnswers = async () => {
      try {
        const answers = await AnswerService.getAnswerByUserId(userId);
        // Sadece aktif cevapları filtrele
        const activeAnswers = answers.filter(answer => answer.isActive !== false);
        setAnswers(activeAnswers);
      } catch (error) {
        console.error("Error fetching answers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnswers();
  }, [userId]);

  return { answers, loading };
};

export default useFetchAnswersByUserId;
