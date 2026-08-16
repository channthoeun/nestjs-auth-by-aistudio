// src/auth/auth.controller.ts (NestJS)
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';

@Controller('auth')
export class AuthController {
  @UseGuards(FirebaseAuthGuard)
  @Get('me')
  getProfile(@Request() req: any) {
    return {
      message: 'Authenticated successfully with NestJS via Firebase!',
      user: req.user,
      timestamp: new Date().toISOString(),
    };
  }
}
