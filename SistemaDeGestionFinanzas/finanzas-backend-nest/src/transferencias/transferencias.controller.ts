import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TransferenciasService } from './transferencias.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('transferencias')
@UseGuards(JwtAuthGuard)
export class TransferenciasController {
    constructor(private readonly service: TransferenciasService) { }

    @Get()
    findAll(@Query('id_usuario') id_usuario: string) {
        return this.service.findAll(Number(id_usuario));
    }

    @Post()
    create(@Body() body: {
        id_cuenta_origen: number;
        id_cuenta_destino: number;
        id_usuario_registro: number;
        monto_transferencia: number;
        descripcion_transferencia?: string;
    }) {
        return this.service.create(body);
    }

    @Delete(':id')
    remove(@Param('id') id: string, @Query('id_usuario') id_usuario: string) {
        return this.service.remove(Number(id), Number(id_usuario));
    }
}

