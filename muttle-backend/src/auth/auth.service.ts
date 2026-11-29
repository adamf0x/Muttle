import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { User } from '../user/user.entity.js';
import { randomUUID } from 'crypto';
import { CreateEmailOptions, Resend } from 'resend';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UserService,
        private jwtService: JwtService,
        private configService: ConfigService
    ) {}

    async validateUser(email: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (user) {
            const {...result} = user;
            return result;
        }
        return null;
    }

    async signUpOrSendVerify(email: string) {
        let user = await this.usersService.findOne(email) ?? await this.usersService.createOne(email);
        const rawMagicLinkToken = crypto.randomBytes(32).toString('hex');
        const magicLinkTokenHash = crypto.createHash('sha256').update(rawMagicLinkToken).digest('hex');
        this.usersService.updateMagicLinkTokenHash(user.id, magicLinkTokenHash).then(async (result) => {
            try {
                await this.sendVerifyEmail(rawMagicLinkToken, user.email)
            } catch (e: any) {
                throw e
            }
        })
    }

    async validateRefreshToken(userId: number, token: string): Promise<User | undefined> {
        const hash = crypto.createHash('sha256').update(token).digest('hex');
        const result = await this.usersService.verifyRefreshTokenHash(userId, hash);
        return result
    }

    async sendVerifyEmail(magicLinkToken: string, userEmail: string): Promise<void> {
        const resend = new Resend(this.configService.get('RESEND_API_KEY'));
        try {
            let email: string = this.configService.get('EMAIL') ?? "";
            let emailVerifyLink = this.configService.get('VERSION') === 'dev' ? `http://127.0.0.1:3030/auth/verify?token=${magicLinkToken}` : `https://muttle.adam-fox.com/api/auth/verify?token=${magicLinkToken}`

            let mailOptions: CreateEmailOptions = {
                from: email,
                to: userEmail,
                subject: 'Please verify your muttle account',
                html: `<h1>Muttle</h1><p>Please verify your muttle account by clicking the link below.</p> <p>If you did not request a verification link you may ignore this email.</p><p><a href=${emailVerifyLink}>Click to Verify</a></p>`
            };
            const { data, error } = await resend.emails.send(mailOptions)
             if (error) {
                console.error('Resend error:', error);
                throw new Error(error.message);
            }
        } catch(e: any) {
            throw e
        }
    }

    async verifyMagicLink(rawToken: string): Promise<{ accessToken: string, refreshToken: string } | undefined> {
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        try {
            let user = await this.usersService.verifyMagicLinkTokenHash(tokenHash)
            if (user) {
                const payload = {sub: user.id, email: user.email, role: user.role, verified: user.verified, jti: randomUUID()}
                const [refreshToken, accessToken] = await Promise.all([
                    this.jwtService.signAsync(payload, { secret: this.configService.get<string>('JWT_REFRESH_SECRET'), expiresIn: '7d' }),
                    this.jwtService.signAsync(payload, { secret: this.configService.get<string>('JWT_ACCESS_SECRET'), expiresIn: '15m' })
                ]);
                const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
                await this.usersService.addRefreshTokens(user.id, refreshTokenHash)
                return { accessToken, refreshToken }
            } 
        } catch (exception: any) {
            throw exception
        }
    }

    async refreshSession(user: User) {
        try {
            const payload = {sub: user.id, email: user.email, role: user.role, verified: user.verified, jti: randomUUID()}
            const [refreshToken, accessToken] = await Promise.all([
                this.jwtService.signAsync(payload, { secret: this.configService.get<string>('JWT_REFRESH_SECRET'), expiresIn: '7d' }),
                this.jwtService.signAsync(payload, { secret: this.configService.get<string>('JWT_ACCESS_SECRET'), expiresIn: '15m' })
            ]);
            const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
            await this.usersService.addRefreshTokens(user.id, refreshTokenHash)
            return { accessToken, refreshToken }
        } catch (exception: any) {
            throw exception
        }
    }
} 
