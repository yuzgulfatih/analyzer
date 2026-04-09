import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Survey } from './surveyEntity';
import { Option } from './optionEntity';
import { Answer } from './answerEntity';

@Entity()
export class Question {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    questionText: string;

    @Column({ default: true })
    isActive: boolean;

    @Column()
    type: 'text' | 'multiple_choice' | 'dropdown' | 'rating' | 'text_datetime' | 'text_rating' | 'datetime' | 'numeric';

    @Column({ nullable: true })
    defaultAnswer: string | null;

    @Column({ type: 'boolean', default: false })
    isConstant: boolean;

    @ManyToOne(() => Survey, survey => survey.questions)
    survey: Survey;

    @OneToMany(() => Option, option => option.question)
    options: Option[];

    @OneToMany(() => Answer, answer => answer.question)
    answers: Answer[];

    @CreateDateColumn()
    createDate: Date;
} 