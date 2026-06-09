import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditoriaCambio } from './entities/auditoria-cambio.entity';

@Injectable()
export class AuditoriaCambiosService {
    constructor(
        @InjectRepository(AuditoriaCambio)
        private auditoriaRepo: Repository<AuditoriaCambio>,
    ) { }

    findAll() {
        return this.auditoriaRepo.find({
            order: { fecha_cambio: 'DESC' },
            take: 200 // Limitar a los 200 más recientes para el Admin
        });
    }
}
