import { Repository } from 'typeorm';
import { Option } from '../entities/optionsEntity';
import { BaseRepository } from './baseRepository';

export class OptionRepository extends BaseRepository<Option> {
  protected entity = Option;

  constructor(factoryId: string) {
    super(factoryId);
  }

  async deleteOptionsByQuestionId(questionId: number) {
    const repository = await this.getRepository();
    const options = await repository.find({
      where: { question: { id: questionId } },
    });

    if (options.length === 0) {
      return [];
    }

    return repository.remove(options);
  }

  // Parent-child ilişkisi metodları
  async addChildOption(parentId: number, childOptionData: Partial<Option>): Promise<Option> {
    const repository = await this.getRepository();
    
    // Parent option'ı bul
    const parentOption = await repository.findOne({ where: { id: parentId } });
    if (!parentOption) {
      throw new Error('Parent option not found');
    }

    // Child option'ı oluştur
    const childOption = new Option();
    Object.assign(childOption, childOptionData);
    childOption.parentId = parentId;
    childOption.question = parentOption.question; // Aynı soruya ait olacak

    // Child option'ı kaydet
    const savedChildOption = await repository.save(childOption);

    // Parent'ın children listesini güncelle
    const currentChildren = parentOption.children || [];
    const updatedChildren = [...currentChildren, savedChildOption.id];
    
    await repository.update(parentId, { children: updatedChildren });

    return savedChildOption;
  }

  async getChildOptions(parentId: number): Promise<Option[]> {
    const repository = await this.getRepository();
    return repository.find({
      where: { parentId: parentId },
      order: { createDate: 'ASC' }
    });
  }

  async getParentOption(childId: number): Promise<Option | null> {
    const repository = await this.getRepository();
    const childOption = await repository.findOne({ where: { id: childId } });
    
    if (!childOption || !childOption.parentId) {
      return null;
    }

    return repository.findOne({ where: { id: childOption.parentId } });
  }

  async removeChildOption(childId: number): Promise<boolean> {
    const repository = await this.getRepository();
    
    // Child option'ı bul
    const childOption = await repository.findOne({ where: { id: childId } });
    if (!childOption) {
      return false;
    }

    // Eğer parent'ı varsa, parent'ın children listesinden çıkar
    if (childOption.parentId) {
      const parentOption = await repository.findOne({ where: { id: childOption.parentId } });
      if (parentOption && parentOption.children) {
        const updatedChildren = parentOption.children.filter(id => id !== childId);
        await repository.update(childOption.parentId, { children: updatedChildren });
      }
    }

    // Child option'ı sil
    await repository.remove(childOption);
    return true;
  }

  async getOptionsWithChildren(questionId: number): Promise<Option[]> {
    const repository = await this.getRepository();
    const options = await repository.find({
      where: { question: { id: questionId } },
      order: { createDate: 'ASC' }
    });

    // Parent options'ları bul (parentId = null olanlar)
    const parentOptions = options.filter(option => option.parentId === null);
    
    // Her parent için children'larını getir
    const optionsWithChildren = await Promise.all(
      parentOptions.map(async (parentOption) => {
        const children = await this.getChildOptions(parentOption.id);
        return {
          ...parentOption,
          childOptions: children
        };
      })
    );

    return optionsWithChildren as Option[];
  }

  async updateOptionsForQuestion(questionId: number, optionTexts: string[]) {
    try {
      const repository = await this.getRepository();
      // Get existing options
      const existingOptions = await repository.find({
        where: { question: { id: questionId } }
      });

      console.log('Updating options for question ID:', questionId);
      console.log('Existing options:', existingOptions.map(o => ({ id: o.id, text: o.optionText })));
      console.log('Requested option texts:', optionTexts);

      // If no existing options, create all new ones
      if (existingOptions.length === 0) {
        console.log('No existing options found, creating all new');
        const newOptions = optionTexts.map(optionText => {
          const option = new Option();
          option.optionText = optionText;
          option.question = { id: questionId } as any;
          return option;
        });
        
        const savedOptions = await repository.save(newOptions);
        console.log('Created all new options:', savedOptions.map(o => ({ id: o.id, text: o.optionText })));
        return savedOptions;
      }

      // Create updated options list
      const updatedOptions = [];
      
      // Reuse existing options where possible
      for (let i = 0; i < optionTexts.length; i++) {
        const newText = optionTexts[i];
        
        if (i < existingOptions.length) {
          // Update existing option
          const existingOption = existingOptions[i];
          existingOption.optionText = newText;
          updatedOptions.push(existingOption);
          console.log(`Updating existing option ID ${existingOption.id} from "${existingOption.optionText}" to "${newText}"`);
        } else {
          // Create new option
          const option = new Option();
          option.optionText = newText;
          option.question = { id: questionId } as any;
          updatedOptions.push(option);
          console.log(`Creating new option with text "${newText}"`);
        }
      }
      
      // Remove extra options if new list is shorter
      if (optionTexts.length < existingOptions.length) {
        const optionsToRemove = existingOptions.slice(optionTexts.length);
        console.log('Removing extra options:', optionsToRemove.map(o => ({ id: o.id, text: o.optionText })));
        await repository.remove(optionsToRemove);
      }
      
      // Save updated options
      const savedOptions = await repository.save(updatedOptions);
      console.log('Final updated options:', savedOptions.map(o => ({ id: o.id, text: o.optionText })));
      
      return savedOptions;
    } catch (error) {
      console.error('Error updating options for question:', error);
      throw error;
    }
  }
}
