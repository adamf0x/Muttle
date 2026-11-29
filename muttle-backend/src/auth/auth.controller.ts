import { Controller, Post, Body, Get, Delete, Request, UseGuards, Query, Res, HttpException, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { AuthService } from './auth.service.js';
import { Public } from './decorators/public.decorator.js';
import { UserService } from '../user/user.service.js';
import { JwtRefreshGuard } from './guards/jwt-refresh-guard.js';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService, private readonly userService: UserService, private readonly configService: ConfigService) {}

    @Public()
    @Post('/logout')
    async logout(@Request() req: any, @Res({ passthrough: true }) res: Response) {
        const token = req.cookies['refresh_token'];
        await this.userService.revokeToken(token)
        res.clearCookie('refresh_token', { path: "/" });
        return { success: true }
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Post('/logout-all')
    async logoutAll(@Request() req: any, @Res({ passthrough: true }) res: Response) {
        res.clearCookie('refresh_token', { path: "/" });
        this.userService.revokeAllTokens(req.user.id)
        return { success: true }
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Post('/create-user')
    async createUser(@Body() createUserDTO: { email: string, role: Role, verified: boolean }) {
        return this.userService.createOne(createUserDTO.email, createUserDTO.role, createUserDTO.verified);
    }

    @Public()
    @Post('/signup')
    async signInUp(@Body() newEmailDTO: { email: string }) {
        try {
            return this.authService.signUpOrSendVerify(newEmailDTO.email);
        } catch (e: any) {
            return new HttpException((e as Error).message, HttpStatus.BAD_REQUEST)
        }
    }

    @UseGuards(JwtRefreshGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Get('/refresh-session')
    async refreshSession(@Request() req: any, @Res({passthrough: true}) res: Response) {
        const rawToken = req.cookies['refresh_token'];
        if (!rawToken) {
            throw new UnauthorizedException("No refresh token provided");
        }
        const revoked = await this.userService.revokeToken(rawToken);
        if (!revoked.success) {
             throw new UnauthorizedException("Invalid or expired refresh token");
        }
        const result = await this.authService.refreshSession(req.user);
        if (!result.refreshToken || !result.accessToken){
            throw new UnauthorizedException("Invalid session");
        }
        res.cookie('refresh_token', result?.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7*24*60*60*1000, // milliseconds
            path: "/"
        });
        return result.accessToken
    }  

    @Public()
    @Get('/verify')
    async verifyEmail(@Request() req: any, @Res() res: Response, @Query('token') token: string) {
        const result = await this.authService.verifyMagicLink(token);
        if (!result?.refreshToken) {
            throw new UnauthorizedException("Invalid or expired magic link token")
        }
        res.cookie('refresh_token', result?.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7*24*60*60*1000, // milliseconds
            path: "/"
        });
        return this.configService.get('VERSION') === 'dev' ? res.redirect(`http://localhost:5173?token=${result?.accessToken}`) : res.redirect(`https://muttle.adam-fox.com/?token=${result?.accessToken}`);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Get('/me') 
    async validateLogin(@Request() req: any) {
        return req.user;
    }
}
