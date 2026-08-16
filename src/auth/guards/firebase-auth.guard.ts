// src/auth/guards/firebase-auth.guard.ts (NestJS)
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { FirebaseAdminService } from '../firebase-admin.service';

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
      // Verify token with Google servers
      const decodedUser = await this.firebaseAdmin.verifyToken(token);

      // Attach the authenticated user to the request object
      request.user = {
        uid: decodedUser.uid,
        email: decodedUser.email,
        name: decodedUser.name || decodedUser.email?.split('@')[0],
        picture: decodedUser.picture,
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired Firebase token');
    }
  }
}
