// src/auth/firebase-admin.service.ts
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getAuth, Auth, DecodedIdToken } from 'firebase-admin/auth';

@Injectable()
export class FirebaseAdminService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseAdminService.name);
  private app!: App;
  private auth!: Auth;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    if (getApps().length === 0) {
      this.app = initializeApp({
        projectId:
          this.configService.get<string>('nestjs-auth-by-aistudio') ||
          'nestjs-auth-by-aistudio',
      });
      this.logger.log('🔥 Firebase Admin SDK initialized');
    } else {
      this.app = getApps()[0];
    }

    this.auth = getAuth(this.app);
  }

  async verifyToken(token: string): Promise<DecodedIdToken> {
    return this.auth.verifyIdToken(token);
  }
}