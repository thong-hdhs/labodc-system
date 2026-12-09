import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '@labodc/shared-types';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Optional()
    private readonly authService?: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization Bearer token');
    }

    const token = authHeader.slice(7).trim();
    let payload: JwtPayload & { iat?: number };
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload & { iat?: number }>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'labodc_access_secret_d5',
      });
    } catch {
      throw new UnauthorizedException('Access token is expired or invalid');
    }

    if (this.authService) {
      try {
        await this.authService.validateJwtSession(payload);
      } catch (err) {
        if (
          err instanceof UnauthorizedException ||
          err instanceof ForbiddenException
        ) {
          throw err;
        }
        throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
      }
    }

    request.user = payload;
    return true;
  }
}