import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { SearchMemberDto } from './dto/search-member.dto';

@Injectable()
export class MembersService {
  constructor(private readonly db: DatabaseService) {}

  async getProfile(userId: string) {
    const profile = await this.db.members.findByUserId(userId);
    if (!profile) throw new NotFoundException('Member profile not found');
    return profile;
  }

  async createProfile(userId: string, dto: CreateMemberDto) {
    const existing = await this.db.members.findByUserId(userId);
    if (existing) throw new BadRequestException('Profile already exists');
    return this.db.members.create(userId, dto);
  }

  async updateProfile(userId: string, dto: UpdateMemberDto) {
    const updated = await this.db.members.update(userId, dto);
    if (!updated) throw new NotFoundException('Member profile not found');
    return updated;
  }

  async search(filters: SearchMemberDto, currentUserId: string) {
    return this.db.members.search(filters, currentUserId);
  }

  async getRecommendations(currentUserId: string) {
    return this.db.members.getRecommendations(currentUserId);
  }

  async sendConnectRequest(senderId: string, targetUserId: string) {
    if (senderId === targetUserId) {
      throw new BadRequestException('Cannot connect with yourself');
    }
    return this.db.connections.send(senderId, targetUserId);
  }

  async respondRequest(
    connectionId: string,
    receiverId: string,
    status: 'accepted' | 'rejected',
  ) {
    const res = await this.db.connections.respond(
      connectionId,
      receiverId,
      status,
    );
    if (!res) throw new NotFoundException('Connection request not found');
    return res;
  }
}
