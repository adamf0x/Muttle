import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, Unique } from 'typeorm';
import { Breed } from '../breed/breed.entity.js';
import { User } from '../user/user.entity.js';

@Entity('day') // The name of the table in the database
export class Day {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date', unique: true }) 
  date: Date;

  @Column()
  mixBreedImageURL: string;

  @ManyToMany(() => Breed, { cascade: false })
  @JoinTable()
  breeds: Breed[];
}