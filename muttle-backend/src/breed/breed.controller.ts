import { Controller, Post, Body, Get, Delete, Request, UseGuards, Query, Req, Patch } from '@nestjs/common';
import { BreedService } from './breed.service.js'
import { Public } from '../auth/decorators/public.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { UpdateBreedDto } from './dto/update-breed.dto.js';

@Controller('breeds')
export class BreedController {
    constructor(private readonly breedService: BreedService) {}

    @UseGuards(JwtAuthGuard, RolesGuard) 
    @Roles([Role.ADMIN])
    @Patch('/update-one')
    async updateBreed(@Req() req: any, @Body() { breedId, updateBreedDTO }: { breedId: number, updateBreedDTO: UpdateBreedDto }) {
        return this.breedService.updateBreed(breedId, updateBreedDTO)
    }

    @Public()
    @Get('/all-breeds')
    async getBreeds(@Request() req: any) {
        return this.breedService.getBreeds();
    }
}
