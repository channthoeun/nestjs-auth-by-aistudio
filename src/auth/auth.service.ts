// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service';
import { DatabaseService } from '../database/database.service';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
  picture: string;
  emailVerified: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly firebaseAdmin: FirebaseAdminService,
    private readonly db: DatabaseService,
  ) {}

  /**
   * Validates the Firebase ID token and auto-syncs the user to PostgreSQL
   */
  async validateFirebaseToken(idToken: string): Promise<AuthenticatedUser> {
    try {
      const decoded = await this.firebaseAdmin.verifyToken(idToken);
      const name = decoded.name || decoded.email?.split('@')[0] || 'User';
      const email = decoded.email || `${decoded.uid}@anonymous.com`;

      // Auto-sync user into PostgreSQL
      await this.db.users.upsert(decoded.uid, email, name);

      return {
        uid: decoded.uid,
        email,
        name,
        picture:
          decoded.picture ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`,
        emailVerified: !!decoded.email_verified,
      };
    } catch (err: any) {
      console.error('🔥 Firebase Token Verification Failed:', err.message);
      throw new UnauthorizedException(
        `Invalid or expired Firebase token: ${err.message}`,
      );
    }
  }
}
