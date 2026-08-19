// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller'; // <-- Import here
import { AuthService } from './auth.service';
import { FirebaseAdminService } from './firebase-admin.service';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [AuthController], // <-- MUST BE IN CONTROLLERS ARRAY
  providers: [AuthService, FirebaseAdminService, FirebaseAuthGuard],
  exports: [AuthService, FirebaseAdminService, FirebaseAuthGuard],
})
export class AuthModule {}
