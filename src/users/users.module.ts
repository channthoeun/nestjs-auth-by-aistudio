// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { DatabaseModule } from '../database/database.module'; // <-- 1. Import this

@Module({
  imports: [DatabaseModule], // <-- 2. Add to imports array
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
