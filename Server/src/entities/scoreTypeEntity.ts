import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class ScoreType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  factoryId: number;

  @Column()
  name: string; // Puanlama sebebinin adı (örn: "Geç teslim", "Başarılı proje")

  @Column()
  scores: number; // Bu sebep için verilecek/çıkarılacak sabit puan

  @Column({ default: true })
  isActive: boolean;
}
