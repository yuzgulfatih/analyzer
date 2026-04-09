import { Repository } from "typeorm";
import { User } from "../entities/userEntity";
import { BaseRepository } from "./baseRepository";

export class UserRepository extends BaseRepository<User> {
    protected entity = User;

    constructor(factoryId: string) {
        super(factoryId);
    }

    async findUserByName(username: string) {
        const result = await this.findAll({ username } as any);
        return Array.isArray(result) ? result[0] : result.data[0];
    }

    async getUsersByFactoryId(factoryId: string, role?: string, sortBy?: 'username' | 'overallScore', sortOrder: 'ASC' | 'DESC' = 'ASC') {
        const repository = await this.getRepository();
        const query = repository.createQueryBuilder('user')
            .where('user.factoryId = :factoryId', { factoryId });

        // Role parametresi varsa role koşulu ekle
        if (role && role !== 'undefined') {
            query.andWhere('user.role = :role', { role });
        }

        if (sortBy) {
            query.orderBy(`user.${sortBy}`, sortOrder);
        }

        const result = await query.getMany();
        return result;
    }

    async updateUserById(id: number, updateData: Partial<User>) {
        const user = await this.findById(id);
        if (!user) {
            return null;
        }
        Object.assign(user, updateData);
        return await this.save(user);
    }

    async deleteUser(userId: number) {
        try {
            const user = await this.findById(userId);
            if (!user) {
                throw new Error(`User with ID ${userId} not found`);
            }
            
            const queryRunner = (await this.getRepository()).manager.connection.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();
            
            try {
                await queryRunner.manager.query(
                    `DELETE FROM score_log WHERE "userId" = $1`, [userId]
                );
                
                await queryRunner.manager.query(
                    `DELETE FROM work_log WHERE "userId" = $1`, [userId]
                );
                
                await queryRunner.manager.query(
                    `DELETE FROM answer WHERE "userId" = $1`, [userId]
                );
                
                await this.delete(userId);
                
                await queryRunner.commitTransaction();
                return { success: true, message: `User ${user.username} deleted successfully` };
            } catch (transactionError: any) {
                await queryRunner.rollbackTransaction();
                throw new Error(`Failed to delete user: ${transactionError.message}`);
            } finally {
                await queryRunner.release();
            }
        } catch (error) {
            console.error(`Error deleting user with ID ${userId}:`, error);
            throw error;
        }
    }
} 
