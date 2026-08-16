// src/auth/guards/firebase-auth.guard.ts (NestJS)
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin.service';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  name: string;
  picture: string;
  emailVerified: boolean;
  signInProvider: string;
  phoneNumber?: string;
}

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.split('Bearer ')[1];

    try {
      const decoded = await this.firebaseAdmin.verifyToken(token);

      const name = decoded.name || decoded.email?.split('@')[0] || 'User';
      // Use Firebase photo or generate an avatar fallback
      const picture =
        decoded.picture ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`;

      const user: AuthenticatedUser = {
        uid: decoded.uid,
        email: decoded.email,
        name: name,
        picture: picture,
        emailVerified: !!decoded.email_verified,
        signInProvider: decoded.firebase?.sign_in_provider || 'password',
        phoneNumber: decoded.phone_number,
      };

      request.user = user;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired Firebase token');
    }
  }
}
