"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OptionRepository = void 0;
const data_source_1 = require("../utils/data-source");
const optionsEntity_1 = require("../entities/optionsEntity");
class OptionRepository {
    constructor() {
        this.optionRepository = data_source_1.AppDataSource.getRepository(optionsEntity_1.Option);
    }
    // Anketleri fabrikaya göre listelemek (Factory ile ilişkilendirilmiş)
    create(option) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.optionRepository.save(option);
        });
    }
}
exports.OptionRepository = OptionRepository;
