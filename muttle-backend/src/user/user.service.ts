import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { IsNull, MoreThan, Repository, UpdateResult } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity.js'
import { Role } from '../auth/role.enum.js';
import { RefreshToken } from '../refreshToken/refresh-token.entity.js';
import { GameDataDto } from '../UserDayPlay/dto/game-data-dto.dto.js';
import { Cron, CronExpression } from '@nestjs/schedule';
import { createHash } from 'crypto';
import { UserDayPlay } from '../UserDayPlay/userDayPlay.entity.js';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(RefreshToken)
        private refreshTokenRepository: Repository<RefreshToken>,
        @InjectRepository(UserDayPlay)
        private userDayPlayRepository: Repository<UserDayPlay>
      ) {}

    async findOne(email: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { email: email }, relations: {refreshTokens: true} })
    }

    async findAll(): Promise<User[]> {
        return this.userRepository.find({ relations: {refreshTokens: true, plays: true} });
    }

    createOne(email: string, role: Role = Role.USER, verified: boolean = false): Promise<User> {
        return this.userRepository.save({ email: email, role: role, verified: verified })
    }

    save(user: User) {
        this.userRepository.save(user)
    }

    async getProfileInfo(userId: number): Promise<{played: number, won: number}> {
        const profileInfo = await this.userDayPlayRepository.createQueryBuilder('play')
            .select('COUNT(*)', 'played')
            .addSelect('SUM(CASE WHEN play.won = 1 THEN 1 ELSE 0 END)', 'won')
            .addSelect('SUM(hintsUsed)', 'hintsUsed')
            .where('play.userId = :userId', { userId })
            .andWhere('play.won IS NOT NULL')
            .getRawOne();
        if (profileInfo) {
            return profileInfo
        } else {
            throw new BadRequestException(`Could not get profile info for userId: ${userId}`);
        }
    }

    async updateMagicLinkTokenHash(userId: number, magicLinkTokenHash: string): Promise<UpdateResult> {
        return this.userRepository.update(userId, {
            magicLinkTokenHash: magicLinkTokenHash,
            magicLinkTokenExpiry: Date.now() + 15 * 60 * 1000
        })
    }

    async verifyMagicLinkTokenHash(tokenHash: string): Promise<User> {
        let user = await this.userRepository.createQueryBuilder('user')
        .addSelect('user.magicLinkTokenHash')
        .where('user.magicLinkTokenHash = :tokenHash', { tokenHash })
        .andWhere(`user.magicLinkTokenExpiry > :now`, { now: Date.now() })
        .getOne()

        if (!user) {
            throw new UnauthorizedException('Invalid or expired token');
        }

        await this.userRepository.update(user.id, {
            magicLinkTokenHash: null,
            magicLinkTokenExpiry: null
        })
        return user
    }

    async verifyRefreshTokenHash(userId: number, tokenHash: string): Promise<User | undefined> {
        let tokenRecord = await this.refreshTokenRepository.findOne({
            where: {
                userId: userId,
                tokenHash: tokenHash,
                expiresAt: MoreThan(Date.now()), 
                revokedAt: IsNull(),
            },
            relations: {user: true}
        })
        
        return tokenRecord?.user
    }

    async addRefreshTokens(userId: number, refreshTokenHash: string) {
        await this.refreshTokenRepository.save({
            userId, 
            tokenHash: refreshTokenHash,
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
        })
    }

    async revokeToken(oldRawToken: string) {
        const oldTokenHash = createHash('sha256').update(oldRawToken).digest('hex');
        try{ 
            await this.refreshTokenRepository.createQueryBuilder('token')
                .update(RefreshToken)
                .set({ revokedAt: Date.now() })
                .where('tokenHash = :tokenHash', {tokenHash: oldTokenHash})
                .andWhere('revokedAt IS NULL')
                .execute()
            return {success: true}
        }catch {
            throw new BadRequestException("Could not revoke token");
        }
    }

    async revokeAllTokens(userId: number) {
        await this.refreshTokenRepository.createQueryBuilder('token')
            .update(RefreshToken)
            .set({ revokedAt: Date.now() })
            .where('userId = :userId', {userId})
            .andWhere('tokenHash IS NULL')
            .execute()
    }

    @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async purgeExpiredRefreshTokens() {
        const cutoff = Date.now();
            const revokedCutoff = cutoff - 7 * 24 * 60 * 60 * 1000; // 7 days ago
        await this.refreshTokenRepository
            .createQueryBuilder()
            .delete()
            .from(RefreshToken)
            .where('expiresAt < :cutoff', { cutoff })
            .orWhere('revokedAt IS NOT NULL AND revokedAt < :revokedCutoff', { revokedCutoff })
            .execute();
    }
    
    async updateScores(gameData: GameDataDto, userId: number) {

        return { success: true };

    }
} 
