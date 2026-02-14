import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { Incident } from './entities/incident.entity';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class IncidentsService {
  constructor(
    @InjectRepository(Incident)
    private incidentsRepository: Repository<Incident>,
    private readonly eventsGateway: EventsGateway,
  ) { }

  async create(createIncidentDto: CreateIncidentDto) {
    const analysis = this.analyzeThreat(createIncidentDto.text);
    const incident = this.incidentsRepository.create({
      text: createIncidentDto.text,
      type: analysis.type,
      priority: analysis.priority,
      lat: createIncidentDto.lat,
      lng: createIncidentDto.lng,
    });
    const savedIncident = await this.incidentsRepository.save(incident);
    this.eventsGateway.emitNewIncident(savedIncident);
    return savedIncident;
  }

  findAll() {
    return this.incidentsRepository.find();
  }

  findOne(id: string) {
    return this.incidentsRepository.findOneBy({ id });
  }

  async update(id: string, updateIncidentDto: UpdateIncidentDto) {
    await this.incidentsRepository.update(id, updateIncidentDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.incidentsRepository.delete(id);
    return { deleted: true };
  }

  analyzeThreat(text: string): { type: string; priority: string } {
    const highThreatKeywords = ['ไฟ', 'ระเบิด', 'ชน', 'ตาย'];
    const lowThreatKeywords = ['รถติด', 'น้ำท่วม'];

    if (highThreatKeywords.some((keyword) => text.includes(keyword))) {
      return { type: 'ACCIDENT', priority: 'HIGH' };
    }

    if (lowThreatKeywords.some((keyword) => text.includes(keyword))) {
      return { type: 'GENERAL', priority: 'LOW' };
    }

    return { type: 'UNCLEAR', priority: 'LOW' };
  }
}
