import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { TransaccionesService } from './transacciones.service';
import { CreateTransaccionDto } from './dto/create-transaccion.dto';
import { UpdateTransaccionDto } from './dto/update-transaccion.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('transacciones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransaccionesController {
    constructor(private readonly transaccionesService: TransaccionesService) { }

    @Post()
    @Roles('Administrador', 'Cajero') // Cajero/Admin manejan movimientos
    create(@Body() createTransaccionDto: CreateTransaccionDto) {
        return this.transaccionesService.create(createTransaccionDto);
    }

    @Get()
    findAll() {
        return this.transaccionesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.transaccionesService.findOne(+id);
    }

    @Put(':id')
    @Roles('Administrador', 'Cajero')
    update(@Param('id') id: string, @Body() updateTransaccionDto: UpdateTransaccionDto) {
        return this.transaccionesService.update(+id, updateTransaccionDto);
    }

    @Patch(':id')
    @Roles('Administrador', 'Cajero')
    patchUpdate(@Param('id') id: string, @Body() updateTransaccionDto: UpdateTransaccionDto) {
        return this.transaccionesService.update(+id, updateTransaccionDto);
    }

    @Delete(':id')
    @Roles('Administrador', 'Cajero')
    remove(@Param('id') id: string) {
        return this.transaccionesService.remove(+id);
    }
}
