import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Question } from './questionEntity';

@Entity()
export class Option {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    optionText: string;

    @Column({ default: true })
    isActive: boolean;

    @ManyToOne(() => Question, question => question.options)
    question: Question;

    @CreateDateColumn()
    createDate: Date;
} 