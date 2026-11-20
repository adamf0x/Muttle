import { Controller, Request, Get, Post, Body, HttpException, HttpStatus} from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator.js';
import { BreedService } from './breed/breed.service.js';
import { ConfigService } from '@nestjs/config';


@Controller()
export class AppController {
  constructor(
    private readonly breedService: BreedService,
    private readonly configService: ConfigService
  ) {}

  @Public()
  @Post('/turnstile') 
  async verifyTurnstile(@Body() turnstileDTO: { token: string }) {
    const secret = this.configService.get<string>('TURNSTILE_KEY');
    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { 
      method: 'POST', headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ secret: secret, response: turnstileDTO.token })}
    )
    if (!result.ok) {
      throw new HttpException("Turnstile verification failed", HttpStatus.BAD_REQUEST);
    }
    return { verified: true }
  }

  @Public()
  @Get('breeds/find/:breedName')
  async getBreed(@Request() req: any) {
    return this.breedService.getBreed(req.params.breedName);
  }

  @Public()
  @Get('breeds/all-breeds')
  async getBreeds(@Request() req: any) {
    return this.breedService.getBreeds();
  }


}