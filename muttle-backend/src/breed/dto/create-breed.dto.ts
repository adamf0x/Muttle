import { IsNotEmpty } from 'class-validator'

export class CreateBreedDTO {
    @IsNotEmpty()
    breedName: string

    @IsNotEmpty()
    breedOrigin: string

    @IsNotEmpty()
    breedImageURL: string
}