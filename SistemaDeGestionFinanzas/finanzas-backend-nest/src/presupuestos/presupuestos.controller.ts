import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { PresupuestosService } from './presupuestos.service';
import { DataSource } from 'typeorm';

@Controller('presupuestos')
export class PresupuestosController {
    constructor(
        private readonly service: PresupuestosService,
        private readonly dataSource: DataSource,
    ) { }

    @Get()
    findAll(@Query('id_usuario') id_usuario: string) {
        return this.service.findAll(Number(id_usuario));
    }

    @Get('estado')
    getEstado(@Query('id_usuario') id_usuario: string, @Query('mes') mes: string) {
        const mesActual = mes || new Date().toISOString().substring(0, 7);
        return this.service.getEstado(Number(id_usuario), mesActual, this.dataSource);
    }

    @Post()
    create(@Body() dto: any) {
        return this.service.create(dto);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() dto: any) {
        return this.service.update(Number(id), dto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.service.remove(Number(id));
    }
}
