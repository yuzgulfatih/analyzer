import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class QrCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  url: string;

  @Column({ nullable: true }) // QR kodun base64 formatını tutar
  qrCodeImage: string;

  @Column()
  surveyId: string;

  @Column()
  factoryId: string;

  @Column({ default: 'QR Code' })
  title: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
