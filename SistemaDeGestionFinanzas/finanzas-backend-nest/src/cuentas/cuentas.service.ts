import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Cuenta } from './entities/cuenta.entity';
import { CreateCuentaDto } from './dto/create-cuenta.dto';
import { UpdateCuentaDto } from './dto/update-cuenta.dto';

@Injectable()
export class CuentasService {
    constructor(
        @InjectRepository(Cuenta)
        private cuentasRepository: Repository<Cuenta>,
    ) { }

    create(createCuentaDto: CreateCuentaDto) {
        const cuenta = this.cuentasRepository.create(createCuentaDto);
        return this.cuentasRepository.save(cuenta);
    }

    findAll() {
        return this.cuentasRepository.find({
            where: { fecha_eliminacion: IsNull() }
        });
    }

    async findOne(id: number) {
        const cuenta = await this.cuentasRepository.findOne({ where: { id_cuenta: id, fecha_eliminacion: IsNull() } });
        if (!cuenta) {
            throw new NotFoundException(`Cuenta #${id} not found`);
        }
        return cuenta;
    }

    async update(id: number, updateCuentaDto: UpdateCuentaDto) {
        const cuenta = await this.findOne(id);
        Object.assign(cuenta, updateCuentaDto);
        return this.cuentasRepository.save(cuenta);
    }

    async remove(id: number) {
        const cuenta = await this.findOne(id);
        cuenta.fecha_eliminacion = new Date();
        cuenta.estado_cuenta = 'cerrada';
        return this.cuentasRepository.save(cuenta);
    }
}
