import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetaAhorro } from './entities/meta-ahorro.entity';

@Injectable()
export class MetasAhorroService {
    constructor(
        @InjectRepository(MetaAhorro)
        private repo: Repository<MetaAhorro>,
    ) { }

    findAll(id_usuario: number) {
        return this.repo.find({
            where: { id_usuario },
            order: { fecha_creacion: 'DESC' }
        });
    }

    create(dto: any) {
        return this.repo.save(this.repo.create(dto));
    }

    async update(id: number, dto: any) {
        await this.repo.update(id, dto);
        return this.repo.findOne({ where: { id_meta: id } });
    }

    async remove(id: number) {
        await this.repo.delete(id);
        return { ok: true };
    }

    async abonar(id: number, monto: number) {
        const meta = await this.repo.findOne({ where: { id_meta: id } });
        if (!meta) throw new NotFoundException('Meta no encontrada');
        meta.monto_actual = Number(meta.monto_actual) + Number(monto);
        if (meta.monto_actual >= Number(meta.monto_objetivo)) {
            meta.estado = 'completada';
            meta.monto_actual = Number(meta.monto_objetivo);
        }
        return this.repo.save(meta);
    }
}
