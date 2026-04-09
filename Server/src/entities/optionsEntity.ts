import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Question } from './questionsEntity';

@Entity()
export class Option {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  optionText: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Question, question => question.options)
  question: Question; // Seçenek bir soruya ait

  // Parent-child ilişkisi için alanlar
  @Column({ type: 'int', nullable: true })
  parentId: number | null; // Bu option'ın parent'ının ID'si

  @Column({ type: 'json', nullable: true })
  children: number[] | null; // Bu option'ın çocuklarının ID'leri [1,2,3]

  @CreateDateColumn()
  createDate: Date;
}
