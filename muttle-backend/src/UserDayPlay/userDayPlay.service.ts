import { Injectable } from "@nestjs/common";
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

    async makeGuess(userId: number, gameData: GameDataDto) {
        const existingPlay = await this.userDayPlayRepository.createQueryBuilder('play').leftJoinAndSelect('play.day', 'day').leftJoinAndSelect('day.breeds', 'breeds').where('play.dayId = :dayId', {dayId: gameData.dayId}).getOne();
        if (existingPlay) {
            const correctBreeds = existingPlay.day.breeds.map((breed) => breed.breedName)
            if (gameData.guesses.length > existingPlay.guesses.length) {
                existingPlay.guesses = gameData.guesses;
            }
            const won = correctBreeds.every((breed) => existingPlay.guesses.includes(breed))
            if (won) {
                console.log("won")
                existingPlay.won = true;
            } else if (existingPlay.guesses.length == 8 && !won ) {
                existingPlay.won = false;
            }

            existingPlay.playedAt = Date.now();
            if (gameData.hintsUsed > existingPlay.hintsUsed) {
                existingPlay.hintsUsed = gameData.hintsUsed
            }
            await this.userDayPlayRepository.save(existingPlay);
        } else {
            this.userDayPlayRepository.save({
                userId, 
                dayId: gameData.dayId,
                guesses: gameData.guesses, 
                hintsUsed: gameData.hintsUsed,
                playedAt: Date.now()
            })
        }
    }
}