import * as fs from 'fs';
import * as path from 'path';

export interface FieldMapping {
  questionId: number;
  type: string;
  description: string;
}

export interface SurveyMapping {
  table: string;
  description: string;
  fieldMapping: { [key: string]: FieldMapping };
}

export interface SurveyTableMappingConfig {
  surveyTableMapping: { [surveyId: string]: SurveyMapping };
  defaultBehavior: {
    table: string;
    description: string;
  };
  configuration: {
    version: string;
    lastUpdated: string;
    description: string;
  };
}

class SurveyTableMappingUtil {
  private config: SurveyTableMappingConfig | null = null;
  private configPath: string;

  constructor() {
    this.configPath = path.join(__dirname, '../config/surveyTableMapping.json');
    this.loadConfig();
  }

  private loadConfig(): void {
    try {
      const configFile = fs.readFileSync(this.configPath, 'utf8');
      this.config = JSON.parse(configFile);
      console.log('Survey table mapping configuration loaded successfully');
    } catch (error) {
      console.error('Error loading survey table mapping configuration:', error);
      this.config = null;
    }
  }

  // Survey ID'nin özel tabloya yönlendirilip yönlendirilmeyeceğini kontrol eder
  public shouldRedirectToSpecialTable(surveyId: number): boolean {
    if (!this.config) return false;
    return surveyId.toString() in this.config.surveyTableMapping;
  }

  // Survey ID'ye göre hangi tabloya kaydedileceğini döndürür
  public getTargetTable(surveyId: number): string {
    if (!this.config) return 'answer';
    
    const surveyMapping = this.config.surveyTableMapping[surveyId.toString()];
    if (surveyMapping) {
      return surveyMapping.table;
    }
    
    return this.config.defaultBehavior.table;
  }

  // Survey ID'ye göre field mapping'i döndürür
  public getFieldMapping(surveyId: number): { [key: string]: FieldMapping } | null {
    if (!this.config) return null;
    
    const surveyMapping = this.config.surveyTableMapping[surveyId.toString()];
    if (surveyMapping) {
      return surveyMapping.fieldMapping;
    }
    
    return null;
  }

  // Question ID'ye göre hangi table field'ına map edileceğini bulur
  public getTableFieldByQuestionId(surveyId: number, questionId: number): string | null {
    const fieldMapping = this.getFieldMapping(surveyId);
    if (!fieldMapping) return null;

    for (const [tableField, mapping] of Object.entries(fieldMapping)) {
      if (mapping.questionId === questionId) {
        return tableField;
      }
    }

    return null;
  }

  // Survey mapping'in tamamını döndürür
  public getSurveyMapping(surveyId: number): SurveyMapping | null {
    if (!this.config) return null;
    return this.config.surveyTableMapping[surveyId.toString()] || null;
  }

  // Config'i yeniden yükler (runtime'da değişiklik olursa)
  public reloadConfig(): void {
    this.loadConfig();
  }

  // Tüm config'i döndürür
  public getFullConfig(): SurveyTableMappingConfig | null {
    return this.config;
  }
}

// Singleton instance
export const surveyTableMappingUtil = new SurveyTableMappingUtil(); 