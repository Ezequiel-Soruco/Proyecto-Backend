import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditoriaCambio } from './entities/auditoria-cambio.entity';
import { AuditoriaCambiosService } from './auditoria-cambios.service';
import { AuditoriaCambiosController } from './auditoria-cambios.controller';
import { AuditoriaSubscriber } from './subscribers/auditoria.subscriber';

@Module({
    imports: [TypeOrmModule.forFeature([AuditoriaCambio])],
    controllers: [AuditoriaCambiosController],
    providers: [AuditoriaCambiosService, AuditoriaSubscriber],
    exports: [AuditoriaCambiosService],
})
export class AuditoriaCambiosModule { }
