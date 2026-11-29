import { CreateBreedDTO } from "./create-breed.dto.js";
import { PartialType } from '@nestjs/mapped-types';

export class UpdateBreedDto extends PartialType(CreateBreedDTO) {};