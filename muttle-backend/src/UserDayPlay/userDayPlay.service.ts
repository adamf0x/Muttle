import { Injectable, NotFoundException } from "@nestjs/common";
import { UserDayPlay } from "./userDayPlay.entity.js";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { GameDataDto } from "./dto/game-data-dto.dto.js";

@Injectable()
export class UserDayPlayService {
    constructor(
        @InjectRepository(UserDayPlay)
        private userDayPlayRepository: Repository<UserDayPlay>
    ) {}

    async findAll() {
        return await this.userDayPlayRepository.find();
    }

    async findOne(userId: number, dayId: number) {
        const userPlay = await this.userDayPlayRepository.findOne({
            where: { userId, dayId },
        });

        if (userPlay) {
            return userPlay;
        } else {
            throw new NotFoundException("Could not find a play for this user for specified day");
        }
    }

    async makeGuess(userId: number, gameData: GameDataDto) {
        const existingPlay = await this.userDayPlayRepository.createQueryBuilder('play').leftJoinAndSelect('play.day', 'day').leftJoinAndSelect('day.breeds', 'breeds').where('play.dayId = :dayId', {dayId: gameData.dayId}).getOne();
        if (existingPlay) {
            const correctBreeds = existingPlay.day.breeds.map((breed) => breed.breedName)
            if (gameData.guesses.length > existingPlay.guesses.length) {
                existingPlay.guesses = gameData.guesses;
            }
            const won = correctBreeds.every((breed) => existingPlay.guesses.includes(breed))
            if (won) {
                existingPlay.won = true;
            } else if (existingPlay.guesses.length == 8 && !won ) {
                existingPlay.won = false;
            }

            existingPlay.playedAt = Date.now();
            if (gameData.hintsShown != existingPlay.hintsShown) {
                existingPlay.hintsShown = gameData.hintsShown;
            }
            const result = await this.userDayPlayRepository.save(existingPlay);
            return result
        } else {
            this.userDayPlayRepository.save({
                userId, 
                dayId: gameData.dayId,
                guesses: gameData.guesses, 
                hintsShown: gameData.hintsShown,
                playedAt: Date.now()
            })
        }
    }
}