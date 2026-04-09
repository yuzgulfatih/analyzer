import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Machine } from './machineEntity';

@Entity()
export class MachinePerformanceMetrics {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  factoryId: string;

  @ManyToOne(() => Machine, (machine) => machine.id, { onDelete: 'CASCADE' })
  machine: Machine;

  @Column({ type: 'simple-array' })
  speed_minutes_log: number[];

  @Column({ type: 'simple-array' })
  temperature_minutes_log: number[];

  @Column({ type: 'simple-array' })
  pressure_minutes_log: number[];

  @Column({ type: 'float', nullable: true })
  daily_speed_average: number | null;

  @Column({ type: 'float', nullable: true })
  daily_temperature_average: number | null;

  @Column({ type: 'float', nullable: true })
  daily_pressure_average: number | null;

  @Column()
  userId: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  create_date: Date;
}
