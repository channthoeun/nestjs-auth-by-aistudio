// src/users/users.service.ts
import { Injectable, ConflictException } from '@nestjs/common';
import { DatabaseService, UserRecord } from '../database/database.service';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.db.users.findOne({ email });
  }

  async findById(id: string): Promise<UserRecord | null> {
    return this.db.users.findOne({ id });
  }

  async create(email: string, name: string, id?: string): Promise<UserRecord> {
    const existing = await this.db.users.findOne({ email });
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    return this.db.users.insert({
      id,
      email,
      name,
    });
  }
}
