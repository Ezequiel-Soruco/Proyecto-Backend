import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuditoriaCambiosService } from './auditoria-cambios.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('auditoria-cambios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditoriaCambiosController {
    constructor(private readonly auditoriaService: AuditoriaCambiosService) { }

    @Get()
    @Roles('Administrador') // Solo los Administradores pueden ver el historial de auditoría
    findAll() {
        return this.auditoriaService.findAll();
    }
}
