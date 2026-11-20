import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import type { User } from "../user/user.entity.js";


@Index(['userId', 'tokenHash'], { unique: true })
@Entity()
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne("User", (user: User)  => user.refreshTokens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @Column({unique: true})
  tokenHash: string;

  @Column({type: 'integer'})
  expiresAt: number;

  @Column({ type: 'integer', nullable: true })
  revokedAt: number | null;
}