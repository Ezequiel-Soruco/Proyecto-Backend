import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransaccionesService } from './transacciones.service';
import { TransaccionesController } from './transacciones.controller';
import { Transaccion } from './entities/transaccion.entity';
import { AuditoriaMovimiento } from './entities/auditoria-movimiento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Transaccion, AuditoriaMovimiento])],
  controllers: [TransaccionesController],
  providers: [TransaccionesService],
})
export class TransaccionesModule { }
