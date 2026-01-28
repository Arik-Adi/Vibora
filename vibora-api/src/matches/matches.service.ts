import { Injectable } from '@nestjs/common';
import { CreateMatchDto } from './dto/create-match.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Match } from './entities/match.entity';
import { Repository } from 'typeorm';
import { Point } from 'geojson';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private matchesRepository: Repository<Match>,
  ) { }

  create(createMatchDto: CreateMatchDto) {
    const { latitude, longitude, ...matchData } = createMatchDto;
    const match = this.matchesRepository.create(matchData);

    if (latitude && longitude) {
      const location: Point = {
        type: 'Point',
        coordinates: [longitude, latitude],
      };
      match.location = location;
    }

    return this.matchesRepository.save(match);
  }

  findAll() {
    return this.matchesRepository.find();
  }

  findOne(id: string) {
    return this.matchesRepository.findOneBy({ id });
  }

  async update(id: string, updateMatchDto: any) {
    await this.matchesRepository.update(id, updateMatchDto);
    return this.findOne(id);
  }

  remove(id: string) {
    return this.matchesRepository.delete(id);
  }
}
