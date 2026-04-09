import nodemailer from 'nodemailer';
import { mailContent } from '../utils/mailHtmlContent';

export class MailService {
  private transporter;

  constructor() {
    // Mail gönderici bilgileri
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // Örnek olarak Gmail kullanıldı
      auth: {
        user: "aslanbekirburak@gmail.com", // .env dosyasından çekilecek
        pass: "xwzkspeureypjadd",
      },
    });
  }

  async sendMail(to: string, qrCodeImage: string): Promise<void> {
    try {
      // Alıcı email adresinin varlığını kontrol et
      if (!to || to.trim() === '') {
        console.warn('No recipient email provided, skipping email send');
        return;
      }

      const mailOptions = {
        from: "aslanbekirburak@gmail.com", // Gönderen mail adresi (hardcoded değer kullan)
        to, // Alıcı mail adresi
        subject: 'Hoş Geldiniz!',
        text: 'Sistemimize kayıt olduğunuz için teşekkür ederiz!',
        html: mailContent(qrCodeImage),
        attachments: [
            {
              filename: 'qrcode.png', // Dosya adı
              content: qrCodeImage.split(';base64,').pop(), // Base64'ü çözüyoruz
              encoding: 'base64', // Base64 formatında olduğunu belirtiyoruz
              cid: 'qrCodeImage', // HTML içeriğinde kullanılacak referans ID'si
            },
          ],
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent: ' + info.response);
    } catch (error) {
      console.error('Error sending email:', error);
      // Email gönderme hatası survey oluşturmayı engellememesin
      // throw error; // Bu satırı kaldırıyoruz
    }
  }
}
