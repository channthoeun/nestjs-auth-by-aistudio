import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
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

  async create(
    email: string,
    passwordPlain: string,
    name: string,
  ): Promise<Omit<UserRecord, 'passwordHash'>> {
    // 1. Check if user already exists
    const existing = await this.db.users.findOne({ email });
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    // 3. Insert using db.users.insert
    const user = await this.db.users.insert({
      email,
      passwordHash,
      name,
    });

    const { passwordHash: _, ...result } = user;
    return result;
  }
}
