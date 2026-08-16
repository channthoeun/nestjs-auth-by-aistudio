// src/users/users.service.ts
import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
}

@Injectable()
export class UsersService {
  // In-memory store (replace with your ORM / TypeORM / Prisma)
  private readonly users: User[] = [];

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email);
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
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

    const newUser: User = {
      id: Math.random().toString(36).substring(2, 9),
      email,
      passwordHash,
      name,
    };

    this.users.push(newUser);

    const { passwordHash: _, ...result } = newUser;
    return result;
  }
}
