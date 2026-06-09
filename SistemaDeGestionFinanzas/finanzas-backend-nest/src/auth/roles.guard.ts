import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // Si la ruta no especifica roles, se permite acceso
        if (!requiredRoles) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();
        console.log('RolesGuard -> req.user:', user);

        // Si no está autenticado o no tiene roles => Denegado
        if (!user || !user.roles) {
            throw new ForbiddenException('No tienes permisos suficientes.');
        }

        // Verificar si el usuario tiene al menos uno de los roles requeridos
        const hasRole = requiredRoles.some((role) => user.roles.includes(role));
        if (!hasRole) {
            throw new ForbiddenException(`Requiere rol(es): ${requiredRoles.join(' o ')}`);
        }

        return true;
    }
}
