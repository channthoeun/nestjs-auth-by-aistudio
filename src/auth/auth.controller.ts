// src/auth/auth.controller.ts
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';

@Controller('auth') // <-- 1. Must be 'auth'
export class AuthController {
  @UseGuards(FirebaseAuthGuard)
  @Get('me') // <-- 2. Must be 'me'
  getProfile(@Request() req: any) {
    return {
      status: 'success',
      user: req.user,
      timestamp: new Date().toISOString(),
    };
  }
}
