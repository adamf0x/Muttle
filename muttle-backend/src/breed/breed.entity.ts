import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('breed') // The name of the table in the database
export class Breed {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({unique: true})
  breedName: string;

  @Column()
  breedOrigin: string

  @Column()
  breedImageURL: string
}