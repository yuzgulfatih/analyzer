import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Factory } from './factoryEntity';
import { Question } from './questionsEntity';
import { Answer } from './answerEntity';

@Entity()
export class Survey {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Factory)
  factory: Factory; // Her anket bir fabrikaya ait olmalı

  @OneToMany(() => Question, question => question.survey)
  questions: Question[]; // Bir anket birden fazla soru içerebilir

  @OneToMany(() => Answer, answer => answer.question)
  answers: Answer[];

  @CreateDateColumn()
  createDate: Date;
}
