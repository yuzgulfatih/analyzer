import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Option } from './optionsEntity';
import { Question } from './questionsEntity';

@Entity()
export class Answer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  factoryId: string;

  @Column()
  userId: number; // Cevaplayan kullanıcının ID'si (ana veritabanından referans)

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', nullable: true })
  surveyId: number; // Survey ID referansı

  @ManyToOne(() => Question, question => question.answers)
  question: Question; // Cevabın ait olduğu soru

  @Column({ type: 'int', nullable: true })
  optionId: number; // Seçenekli sorularda, verilen seçenek

  @Column('text', { nullable: true })
  answerText: string; // Cevap metni (açık uçlu sorular için)

  @ManyToOne(() => Option, (option) => option.id, { nullable: true, onDelete: 'SET NULL' }) 
  option: Option; // Seçenekli sorularda, verilen seçenek

  @CreateDateColumn()
  createDate: Date;

  @Column({ type: 'int', nullable: true })
  machineId: number;
}
