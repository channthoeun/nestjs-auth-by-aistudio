// src/users/users.service.ts
import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '../database/database.service';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  created_at?: Date;
}

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findByEmail(email: string): Promise<User | undefined> {
    const res = await this.db.query(
      'SELECT id, email, password_hash AS "passwordHash", name, created_at FROM users WHERE email = $1 LIMIT 1',
      [email.toLowerCase()],
    );
    return res.rows[0];
  }

  async findById(id: string): Promise<User | undefined> {
    const res = await this.db.query(
      'SELECT id, email, password_hash AS "passwordHash", name, created_at FROM users WHERE id = $1 LIMIT 1',
      [id],
    );
    return res.rows[0];
  }

  async create(
    email: string,
    passwordPlain: string,
    name: string,
  ): Promise<Omit<User, 'passwordHash'>> {
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    const res = await this.db.query(
      `INSERT INTO users (email, password_hash, name)
       VALUES ($1, $2, $3)
       RETURNING id, email, name, created_at`,
      [email.toLowerCase(), passwordHash, name],
    );

    return res.rows[0];
  }
}
