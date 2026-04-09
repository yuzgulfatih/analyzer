import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Option } from './optionsEntity';

@Entity()
export class Defect {
  @PrimaryGeneratedColumn()
  id: number;

  // Foreign key reference to Option table for defect reason
  @Column({ type: 'int' })
  defectReasonId: number; // Reference to Option.id for defect reason

  // Relationship to Option entity
  @ManyToOne(() => Option, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'defectReasonId' })
  defectReason: Option; // Defect reason option

  // Time tracking fields
  @Column({ type: 'timestamp' })
  defectNotificationTime: Date; // Defect bildirim saati

  @Column({ type: 'timestamp', nullable: true })
  defectSolutionStartTime: Date; // Defect solution start time

  @Column({ type: 'timestamp', nullable: true })
  defectCloseTime: Date; // Defect close time

  @Column({ type: 'int', nullable: true })
  defectTotalTime: number; // Defect total time (in minutes)

  @Column()
  userId: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createDate: Date; // Auto-generated creation timestamp

  @Column({ type: 'text', nullable: true })
  notes: string | null; // Optional notes field for additional information
} 