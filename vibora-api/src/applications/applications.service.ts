import { Injectable } from '@nestjs/common';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Application } from './entities/application.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private applicationsRepository: Repository<Application>,
  ) { }

  create(createApplicationDto: CreateApplicationDto) {
    return this.applicationsRepository.save(createApplicationDto);
  }

  findAll() {
    return this.applicationsRepository.find();
  }

  findOne(id: string) {
    return this.applicationsRepository.findOneBy({ id });
  }

  async update(id: string, updateApplicationDto: UpdateApplicationDto) {
    await this.applicationsRepository.update(id, updateApplicationDto);
    return this.findOne(id);
  }

  remove(id: string) {
    return this.applicationsRepository.delete(id);
  }
}
