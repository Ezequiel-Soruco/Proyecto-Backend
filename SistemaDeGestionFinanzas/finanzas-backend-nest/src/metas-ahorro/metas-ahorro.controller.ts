import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { MetasAhorroService } from './metas-ahorro.service';

@Controller('metas-ahorro')
export class MetasAhorroController {
    constructor(private readonly service: MetasAhorroService) { }

    @Get()
    findAll(@Query('id_usuario') id_usuario: string) {
        return this.service.findAll(Number(id_usuario));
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

    @Post(':id/abonar')
    abonar(@Param('id') id: string, @Body('monto') monto: number) {
        return this.service.abonar(Number(id), monto);
    }
}
