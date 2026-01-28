import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Point } from 'geojson';

export enum MatchStatus {
  OPEN = 'OPEN',
  FULL = 'FULL',
  SOS = 'SOS',
  COMPLETED = 'COMPLETED',
}

@Entity()
export class Match {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.id)
  organizer: User;

  @Column({ type: 'uuid' })
  organizerId: string;

  @Column({ type: 'timestamp' })
  start_time: Date;

  @Column({ type: 'timestamp' }) // Approximate duration usually 1.5h
  end_time: Date;

  @Column('float')
  level_min: number;

  @Column('float')
  level_max: number;

  @Column({
    type: 'enum',
    enum: MatchStatus,
    default: MatchStatus.OPEN,
  })
  status: MatchStatus;

  @Column('int')
  slots_needed: number;

  @Column({ nullable: true })
  description: string;

  @Index({ spatial: true })
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: Point;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;
}
