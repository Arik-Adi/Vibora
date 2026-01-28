import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';
import { Point } from 'geojson';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  full_name: string;

  @Column('float')
  level: number;

  @Column({ nullable: true })
  avatar_url: string;

  @Column('text', { array: true, default: [] })
  interests: string[];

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
