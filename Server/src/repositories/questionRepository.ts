import { Repository } from 'typeorm';
import { Question } from '../entities/questionsEntity';
import { BaseRepository } from './baseRepository';

export class QuestionRepository extends BaseRepository<Question> {
  protected entity = Question;

  constructor(factoryId: string) {
    super(factoryId);
  }

  async updateQuestion(id: number, questionData: {
    questionText?: string;
    type?: 'text' | 'multiple_choice' | 'dropdown' | 'rating' | 'text_datetime' | 'text_rating' | 'datetime' | 'numeric';
    defaultAnswer?: string | null;
  }) {
    try {
      const question = await this.findById(id, { options: true });
      if (!question) {
        return null;
      }

      // Update the question properties
      if (questionData.questionText !== undefined) {
        question.questionText = questionData.questionText;
      }
      if (questionData.type !== undefined) {
        question.type = questionData.type;
      }
      if (questionData.defaultAnswer !== undefined) {
        question.defaultAnswer = questionData.defaultAnswer;
      }
      
      // Save the updated question
      return await this.save(question);
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  async deleteQuestionsBySurveyId(surveyId: number) {
    const repository = await this.getRepository();
    const questions = await repository.find({
      where: { survey: { id: surveyId } },
      relations: ['options']
    });

    if (questions.length === 0) {
      return [];
    }

    return repository.remove(questions);
  }
}
