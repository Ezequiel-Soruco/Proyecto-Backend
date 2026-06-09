import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Categoria } from './entities/categoria.entity';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {
    constructor(
        @InjectRepository(Categoria)
        private categoriasRepository: Repository<Categoria>,
    ) { }

    create(createCategoriaDto: CreateCategoriaDto) {
        const categoria = this.categoriasRepository.create(createCategoriaDto);
        return this.categoriasRepository.save(categoria);
    }

    findAll(tipo?: string) {
        const query = this.categoriasRepository.createQueryBuilder('c')
            .where('c.fecha_eliminacion IS NULL');

        if (tipo) {
            query.andWhere('c.tipo_categoria = :tipo', { tipo });
        }

        return query.getMany();
    }

    async findOne(id: number) {
        const categoria = await this.categoriasRepository.findOne({ where: { id_categoria: id, fecha_eliminacion: IsNull() } });
        if (!categoria) {
            throw new NotFoundException(`Categoria #${id} not found`);
        }
        return categoria;
    }

    async update(id: number, updateCategoriaDto: UpdateCategoriaDto) {
        const categoria = await this.findOne(id);
        Object.assign(categoria, updateCategoriaDto);
        return this.categoriasRepository.save(categoria);
    }

    async remove(id: number) {
        const categoria = await this.findOne(id);
        categoria.fecha_eliminacion = new Date();
        return this.categoriasRepository.save(categoria);
    }
}
