import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    handleRequest(err: any, user: any, info: any) {
        console.log('JwtAuthGuard -> user:', user);
        console.log('JwtAuthGuard -> info:', info);
        console.log('JwtAuthGuard -> err:', err);
        if (err || !user) {
            throw err || new UnauthorizedException();
        }
        return user;
    }
}
