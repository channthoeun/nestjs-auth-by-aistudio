// src/auth/auth.controller.ts (NestJS)
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';

@Controller('auth')
export class AuthController {
  @UseGuards(FirebaseAuthGuard)
  @Get('me')
  getProfile(@Request() req: any) {
    return {
      status: 'success',
      data: req.user,
      serverTime: new Date().toISOString(),
    };
  }
}
