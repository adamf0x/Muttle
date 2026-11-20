import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service.js';
import { Request } from 'express';


const cookieExtractor = (req: any): string | null => {
        if (req.cookies && 'refresh_token' in req.cookies && req.cookies.refresh_token.length > 0) {
            return req.cookies.refresh_token
        } 
        return null;
    }

@Injectable()
export class JwtRefreshtrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
        constructor(config: ConfigService, private authService: AuthService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                cookieExtractor,
                ExtractJwt.fromAuthHeaderAsBearerToken()
            ]),
            ignoreExpiration: false,
            secretOrKey: (config.get<string>('JWT_REFRESH_SECRET') || ""),
            passReqToCallback: true
        });
    }

    async validate(req: Request, payload: any) {
        const refreshToken: string = req.cookies['refresh_token']
        return await this.authService.validateRefreshToken(payload.sub, refreshToken)
    }
}