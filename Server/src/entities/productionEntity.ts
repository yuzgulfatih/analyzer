import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Option } from './optionsEntity';

@Entity()
export class Production {
  @PrimaryGeneratedColumn()
  id: number;

  // Foreign key reference to Option table for production data
  @Column({ type: 'int' })
  productionDataId: number; // Reference to Option.id for production data

  // Relationship to Option entity
  @ManyToOne(() => Option, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productionDataId' })
  productionData: Option; // Production data option

  // User input fields
  @Column({ type: 'varchar', length: 100 })
  workOrderNumber: string; // İş emri numarası (user input)

  @Column({ type: 'int' })
  productionQuantity: number; // Üretim adeti (user input)

  @Column()
  userId: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createDate: Date; // Auto-generated creation timestamp

  @Column({ type: 'text', nullable: true })
  notes: string | null; // Optional notes field for additional information
} 