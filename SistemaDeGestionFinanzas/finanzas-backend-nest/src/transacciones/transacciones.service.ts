import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Transaccion } from './entities/transaccion.entity';
import { CreateTransaccionDto } from './dto/create-transaccion.dto';
import { UpdateTransaccionDto } from './dto/update-transaccion.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class TransaccionesService {
    constructor(
        @InjectRepository(Transaccion)
        private transaccionesRepository: Repository<Transaccion>,
    ) { }

    create(createTransaccionDto: CreateTransaccionDto) {
        const data = { ...createTransaccionDto };
        if (!data.referencia_transaccion) {
            data.referencia_transaccion = 'TRX-' + randomBytes(4).toString('hex').toUpperCase();
        }
        // Asignar un usuario de logueo por defecto si no viene
        if (!data.id_usuario_registro) {
            data.id_usuario_registro = 1;
        }
        const transaccion = this.transaccionesRepository.create(data as object);
        return this.transaccionesRepository.save(transaccion);
    }

    findAll() {
        return this.transaccionesRepository.find({
            where: { fecha_eliminacion: IsNull() },
            relations: ['cuenta', 'categoria', 'usuarioRegistro']
        });
    }

    async findOne(id: number) {
        const transaccion = await this.transaccionesRepository.findOne({
            where: { id_transaccion: id, fecha_eliminacion: IsNull() },
            relations: ['cuenta', 'categoria', 'usuarioRegistro']
        });
        if (!transaccion) {
            throw new NotFoundException(`Transaccion #${id} not found`);
        }
        return transaccion;
    }

    async update(id: number, updateTransaccionDto: UpdateTransaccionDto) {
        const transaccion = await this.findOne(id);
        Object.assign(transaccion, updateTransaccionDto);
        return this.transaccionesRepository.save(transaccion);
    }

    async remove(id: number) {
        const transaccion = await this.findOne(id);
        transaccion.fecha_eliminacion = new Date();
        transaccion.estado_transaccion = 'anulada';
        return this.transaccionesRepository.save(transaccion);
    }
}
