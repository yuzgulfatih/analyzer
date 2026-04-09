import { Repository } from "typeorm";
import { QrCode } from "../entities/qrCodeEntity";
import { BaseRepository } from "./baseRepository";

export class QrCodeRepository extends BaseRepository<QrCode> {
    protected entity = QrCode;

    constructor(factoryId: string) {
        super(factoryId);
    }

    // functions
    async createQrCode(qrCode: QrCode) {
        return this.save(qrCode);
    }

    async getRedirectUrl(id: string) {
        const repository = await this.getRepository();
        return repository.findOneBy({ id: parseInt(id) });
    }

    async getQrCodeById(id: number) {
        return this.findById(id);
    }

    async getQrCodesBySurveyId(surveyId: string) {
        const repository = await this.getRepository();
        return repository.findBy({ surveyId });
    }

    async updateQrCode(id: number, updateData: Partial<QrCode>) {
        return this.update(id, updateData);
    }

    async deleteQrCode(id: number) {
        return this.delete(id);
    }
} 
