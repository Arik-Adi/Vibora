import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCourtDto } from './dto/create-court.dto';
import { UpdateCourtDto } from './dto/update-court.dto';
import { Court } from './entities/court.entity';
import * as cheerio from 'cheerio';
import axios from 'axios';

@Injectable()
export class CourtsService {
  private readonly logger = new Logger(CourtsService.name);

  constructor(
    @InjectRepository(Court)
    private courtsRepository: Repository<Court>,
  ) { }

  async scrapeCourts() {
    this.logger.log('Starting scraping of Padel Zone...');
    const url = 'https://padel-zone.co.il/%d7%9e%d7%92%d7%a8%d7%a9%d7%99-%d7%a4%d7%90%d7%93%d7%9c-%d7%91%d7%99%d7%a9%d7%a8%d7%90%d7%9c/';

    try {
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);
      const courts: Partial<Court>[] = [];

      $('.court-cube').each((_, element) => {
        const name = $(element).find('h2.elementor-heading-title').text().trim();
        const link = $(element).find('a').attr('href');

        // Extract address
        // Address is usually inside an elementor widget text editor or heading that contains "כתובת:"
        let address = '';
        $(element).find('.elementor-widget-heading, .elementor-widget-text-editor').each((_, el) => {
          const text = $(el).text();
          if (text.includes('כתובת:')) {
            address = text.replace('כתובת:', '').trim();
          }
        });

        if (name) {
          courts.push({ name, address, url: link });
        }
      });

      this.logger.log(`Found ${courts.length} courts. Starting geocoding...`);

      for (const court of courts) {
        if (court.address) {
          const coordinates = await this.geocodeAddress(court.address);
          if (coordinates) {
            court.location = {
              type: 'Point',
              coordinates: [coordinates.lng, coordinates.lat],
            };
          }

          await this.saveCourt(court);
        }
      }

      return { count: courts.length, message: 'Scraping and processing completed' };

    } catch (error) {
      this.logger.error('Error scraping courts', error);
      throw error;
    }
  }

  private async geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
      // Use Nominatim (OpenStreetMap)
      const encodedAddress = encodeURIComponent(address);
      const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`;

      const { data } = await axios.get(url, {
        headers: {
          'User-Agent': 'ViboraPadelApp/1.0' // Nominatim requires User-Agent
        }
      });

      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }

      this.logger.warn(`Could not geocode address: ${address}`);
      return null;
    } catch (error) {
      this.logger.error(`Geocoding error for ${address}`, error.message);
      return null;
    }
  }

  private async saveCourt(courtData: Partial<Court>) {
    const existing = await this.courtsRepository.findOne({ where: { name: courtData.name } });
    if (!existing) {
      const court = this.courtsRepository.create(courtData);
      await this.courtsRepository.save(court);
      this.logger.log(`Saved new court: ${court.name}`);
    } else {
      // Update existing if needed
      existing.address = courtData.address || existing.address; // Update address just in case
      existing.location = courtData.location || existing.location;
      await this.courtsRepository.save(existing);
    }
  }

  create(createCourtDto: CreateCourtDto) {
    return 'This action adds a new court';
  }

  findAll() {
    return this.courtsRepository.find();
  }

  findOne(id: string) {
    return this.courtsRepository.findOne({ where: { id } });
  }

  update(id: string, updateCourtDto: UpdateCourtDto) {
    return `This action updates a #${id} court`;
  }

  remove(id: string) {
    return `This action removes a #${id} court`;
  }
}
