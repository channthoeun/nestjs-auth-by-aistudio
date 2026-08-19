// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MembersModule } from './members/members.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule, // <-- Ensure DatabaseModule is imported here
    UsersModule,
    AuthModule,
    MembersModule,
  ],
  controllers: [AppController], // <-- Add here
  providers: [AppService],
})
export class AppModule {}
