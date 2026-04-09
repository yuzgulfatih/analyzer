import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Survey } from './surveyEntity';
import { Option } from './optionsEntity';
import { Answer } from './answerEntity';

@Entity()
export class Question {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  questionText: string;

  @Column({ type: 'enum', enum: ['text', 'multiple_choice', 'dropdown', 'rating', 'text_datetime', 'text_rating', 'datetime', 'numeric'] })
  type: 'text' | 'multiple_choice' | 'dropdown' | 'rating' | 'text_datetime' | 'text_rating' | 'datetime' | 'numeric'; // Sorunun türü

  @Column('text', { nullable: true })
  defaultAnswer: string | null //option olan sorularda seçeneklerin indexi tutulacak

  @ManyToOne(() => Survey, (survey) => survey.questions, { onDelete: 'CASCADE' })
  survey: Survey; // Soru bir ankete ait

  @OneToMany(() => Option, (option) => option.question, { cascade: true })
  options: Option[]; // Bir soru birden fazla seçeneğe sahip olabilir

  @OneToMany(() => Answer, (answer) => answer.question)
  answers: Answer[]; // Bir soru birden fazla kullanıcı tarafından cevaplanabilir

  @CreateDateColumn()
  createDate: Date;

  @Column({ default: false })
  isConstant: boolean;

  @Column({ default: true })
  isActive: boolean;
}
