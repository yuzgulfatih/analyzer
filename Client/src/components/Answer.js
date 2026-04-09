import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import AnswerService from "../services/AnswerService";
import { useAuth } from "../contexts/AuthContext";

const Answer = () => {
  const { userId, questionId, factoryId } = useParams();
  const { user } = useAuth();
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnswers = async () => {
      try {
        setLoading(true);
        let response;
        if (userId) {
          response = await AnswerService.getAnswerByUserId(userId, factoryId);
        } else if (questionId) {
          response = await AnswerService.getAnswerByQuestionId(questionId, factoryId);
        }
        setAnswers(response);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to fetch answers");
      } finally {
        setLoading(false);
      }
    };

    fetchAnswers();
  }, [userId, questionId, factoryId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Answers</h1>
      {answers.length === 0 ? (
        <p>No answers found</p>
      ) : (
        <div className="grid gap-4">
          {answers.map((answer) => (
            <div key={answer.id} className="border p-4 rounded-lg shadow">
              <p><strong>Question:</strong> {answer.question.text}</p>
              <p><strong>Answer:</strong> {answer.answer}</p>
              <p><strong>Created At:</strong> {new Date(answer.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Answer; 