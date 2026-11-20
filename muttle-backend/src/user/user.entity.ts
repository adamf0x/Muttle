import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Role } from '../auth/role.enum.js';
import { RefreshToken } from '../refreshToken/refresh-token.entity.js';
import { UserDayPlay } from '../UserDayPlay/userDayPlay.entity.js';

@Entity('user') 
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  role: Role;

  @Column()
  verified: boolean;

  @Column({type: 'text', nullable: true, select: false })
  magicLinkTokenHash: string | null;

  @Column({type: 'integer', nullable: true })
  magicLinkTokenExpiry: number | null;

  @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
  refreshTokens: RefreshToken[];

  @OneToMany(() => UserDayPlay, (userDayPlay) => userDayPlay.user)
  plays: UserDayPlay[];
}