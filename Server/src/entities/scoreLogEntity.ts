import { Entity, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, Column } from 'typeorm';
import { ScoreType } from './scoreTypeEntity';

@Entity()
export class ScoreLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number; // Ödül/cezanın uygulandığı kullanıcının ID'si (ana veritabanından referans)

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => ScoreType) // Ödül/cezanın türü
  scoreType: ScoreType;

  @Column()
  detail: string;

  @CreateDateColumn()
  date: Date; // İşlem tarihi
}
