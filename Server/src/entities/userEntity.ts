import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  surname: string;

  @Column()
  password: string;
  
  @Column()
  email: string;

  @Column({ default: true })
  isActive: boolean;

  @Column()
  factoryId: string;

  @Column({ default: "user" })
  role: string;

  @Column({ type: 'int', default: 0 })
  overallScore: number;

  @CreateDateColumn()
  createDate: Date;

  @Column({ type: 'text', nullable: true })
  image: string;
}
