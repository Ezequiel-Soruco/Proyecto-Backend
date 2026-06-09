import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol } from './entities/rol.entity';

@Injectable()
export class RolesService {
    constructor(
        @InjectRepository(Rol)
        private rolesRepository: Repository<Rol>,
    ) { }

    findAll() {
        return this.rolesRepository.find({
            select: ['id_rol', 'nombre_rol', 'descripcion_rol'],
            order: { nombre_rol: 'ASC' }
        });
    }
}
