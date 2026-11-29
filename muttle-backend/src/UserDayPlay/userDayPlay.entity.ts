import { Entity, PrimaryGeneratedColumn, Column, Index, JoinColumn, ManyToOne} from 'typeorm';
import type { User } from '../user/user.entity.js';
import type { Day } from '../day/day.entity.js';

@Entity()
@Index(['userId', 'dayId'], { unique: true })
export class UserDayPlay {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne('User', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne('Day', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'dayId' })
  day: Day;

  @Column()
  userId: number;

  @Column()
  dayId: number;

  @Column({type: 'simple-json'})
  guesses: string[];

  @Column({ type: 'simple-json' })
  hintsShown: string[];

  @Column({ nullable: true })
  won: boolean;

  @Column({type: 'integer'})
  playedAt: number;
}