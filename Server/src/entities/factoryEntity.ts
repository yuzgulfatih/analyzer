import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Survey } from './surveyEntity';

@Entity()
export class Factory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  image: string;

  @OneToMany(() => Survey, (survey) => survey.factory)
  surveys: Survey[]; // Bir fabrika birden fazla anket içerebilir

  @CreateDateColumn()
  createDate: Date;
}
