import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class WorkLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number; // Kullanıcının ID'si (ana veritabanından referans)

  @Column({ default: true })
  isActive: boolean;

  @Column()
  machineId: number; 

  @Column({ type: 'timestamp' })
  startTime: Date; 

  @Column({ type: 'timestamp', nullable: true })
  endTime: Date; 

  @CreateDateColumn()
  createdAt: Date; 

  @UpdateDateColumn()
  updatedAt: Date; 
}
