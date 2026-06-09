import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Presupuesto } from './entities/presupuesto.entity';

@Injectable()
export class PresupuestosService {
    constructor(
        @InjectRepository(Presupuesto)
        private repo: Repository<Presupuesto>,
    ) { }

    findAll(id_usuario: number) {
        return this.repo.find({
            where: { id_usuario },
            relations: ['categoria'],
            order: { mes_anio: 'DESC' }
        });
    }

    create(dto: any) {
        return this.repo.save(this.repo.create(dto));
    }

    async update(id: number, dto: any) {
        await this.repo.update(id, dto);
        return this.repo.findOne({ where: { id_presupuesto: id }, relations: ['categoria'] });
    }

    async remove(id: number) {
        await this.repo.delete(id);
        return { ok: true };
    }

    async getEstado(id_usuario: number, mes: string, dataSource: any) {
        const presupuestos = await this.repo.find({
            where: { id_usuario, mes_anio: mes },
            relations: ['categoria']
        });

        const results = await Promise.all(presupuestos.map(async (p) => {
            const [row] = await dataSource.query(`
                SELECT COALESCE(SUM(t.monto_transaccion), 0) AS gastado
                FROM transacciones t
                WHERE t.id_categoria = ?
                  AND t.tipo_transaccion = 'gasto'
                  AND DATE_FORMAT(t.fecha_transaccion, '%Y-%m') = ?
                  AND t.fecha_eliminacion IS NULL
                  AND t.estado_transaccion = 'confirmada'
            `, [p.id_categoria, mes]);
            const gastado = Number(row.gastado);
            const limite = Number(p.monto_limite);
            const porcentaje = limite > 0 ? Math.round((gastado / limite) * 100) : 0;
            return {
                ...p,
                gastado,
                porcentaje,
                alerta: porcentaje >= 100 ? 'rojo' : porcentaje >= 80 ? 'amarillo' : 'verde'
            };
        }));

        return results;
    }
}
