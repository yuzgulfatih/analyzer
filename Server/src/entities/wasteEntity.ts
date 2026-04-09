import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Option } from './optionsEntity';

@Entity()
export class Waste {
  @PrimaryGeneratedColumn()
  id: number;

  // Foreign key references to Option table
  @Column({ type: 'int' })
  customerNameId: number; // Reference to Option.id for customer name

  @Column({ type: 'int' })
  productCodeId: number; // Reference to Option.id for product code

  @Column({ type: 'int' })
  wasteReasonId: number; // Reference to Option.id for waste reason

  // Relationships to Option entities
  @ManyToOne(() => Option, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customerNameId' })
  customerName: Option; // Customer name option

  @ManyToOne(() => Option, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productCodeId' })
  productCode: Option; // Product code option

  @ManyToOne(() => Option, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'wasteReasonId' })
  wasteReason: Option; // Waste reason option

  // User input fields
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  wasteAmount: number; // Waste amount (using decimal for precise measurements)

  @Column({ type: 'timestamp', nullable: true })
  wasteDate: Date; // Waste date (can be user input or auto-generated)

  @Column()
  userId: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createDate: Date; // Auto-generated creation timestamp

  @Column({ type: 'text', nullable: true })
  notes: string | null; // Optional notes field for additional information
} 