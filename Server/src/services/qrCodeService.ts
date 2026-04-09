import { QrCode } from '../entities/qrCodeEntity';
import { QrCodeRepository } from '../repositories/qrCodeRepository';
import QRCode from "qrcode";

export class QrCodeService {
  // Yeni anket oluşturma
  async createSurvey(factoryId: string, url: string, surveyId: string): Promise<QrCode> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    const qrCodeImage = await QRCode.toDataURL(url);
    const qrCode = new QrCode();
    qrCode.url = url;
    qrCode.qrCodeImage = qrCodeImage;
    qrCode.surveyId = surveyId;
    qrCode.factoryId = factoryId;
    
    return qrCodeRepository.createQrCode(qrCode);
  }

  async redirectToUrl(factoryId: string, id: string): Promise<boolean | null> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    const qrCode = await qrCodeRepository.getRedirectUrl(id);
    if(!qrCode){
        return null
    }
    if(qrCode.url){
      return true
    }
    else return false;
  }

  async getQrCodeById(factoryId: string, id: number): Promise<QrCode | null> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    return qrCodeRepository.getQrCodeById(id);
  }

  async getQrCodesBySurveyId(factoryId: string, surveyId: string): Promise<QrCode[]> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    return qrCodeRepository.getQrCodesBySurveyId(surveyId);
  }

  async updateQrCode(factoryId: string, id: number, updateData: Partial<QrCode>): Promise<QrCode | null> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    return qrCodeRepository.updateQrCode(id, updateData);
  }

  async deleteQrCode(factoryId: string, id: number): Promise<QrCode | null> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    return qrCodeRepository.deleteQrCode(id);
  }

  async softDeleteQrCode(factoryId: string, id: number): Promise<QrCode | null> {
    const qrCodeRepository = new QrCodeRepository(factoryId);
    console.log(`Soft deleting QR code ${id} - setting isActive = false`);
    return qrCodeRepository.update(id, { isActive: false });
  }
}
