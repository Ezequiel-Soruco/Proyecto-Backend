import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Transferencia } from './entities/transferencia.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class TransferenciasService {
    constructor(
        @InjectRepository(Transferencia)
        private repo: Repository<Transferencia>,
    ) { }

    findAll(id_usuario: number) {
        return this.repo.find({
            where: {
                id_usuario_registro: id_usuario,
                fecha_eliminacion: IsNull(),
            },
            relations: ['cuentaOrigen', 'cuentaDestino'],
            order: { fecha_transferencia: 'DESC' },
        });
    }

    async create(dto: {
        id_cuenta_origen: number;
        id_cuenta_destino: number;
        id_usuario_registro: number;
        monto_transferencia: number;
        descripcion_transferencia?: string;
    }) {
        if (dto.id_cuenta_origen === dto.id_cuenta_destino) {
            throw new BadRequestException('La cuenta origen y destino no pueden ser la misma.');
        }
        const nueva = this.repo.create({
            ...dto,
            referencia_transferencia: 'TRF-' + randomUUID().substring(0, 12).toUpperCase(),
            estado_transferencia: 'completada',
            fecha_transferencia: new Date(),
        });
        const saved = await this.repo.save(nueva);
        return this.repo.findOne({
            where: { id_transferencia: saved.id_transferencia },
            relations: ['cuentaOrigen', 'cuentaDestino'],
        });
    }

    async remove(id: number, id_usuario: number) {
        const trf = await this.repo.findOne({ where: { id_transferencia: id } });
        if (!trf) throw new BadRequestException('Transferencia no encontrada.');
        trf.fecha_eliminacion = new Date();
        trf.id_usuario_elimino = id_usuario;
        await this.repo.save(trf);
        return { ok: true };
    }
}
