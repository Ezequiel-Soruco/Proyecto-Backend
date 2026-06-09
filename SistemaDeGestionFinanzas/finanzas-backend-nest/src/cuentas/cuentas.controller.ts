import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { CuentasService } from './cuentas.service';
import { CreateCuentaDto } from './dto/create-cuenta.dto';
import { UpdateCuentaDto } from './dto/update-cuenta.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('cuentas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CuentasController {
    constructor(private readonly cuentasService: CuentasService) { }

    @Post()
    @Roles('Administrador') // Solo Admin puede crear cuentas
    create(@Body() createCuentaDto: CreateCuentaDto) {
        return this.cuentasService.create(createCuentaDto);
    }

    @Get()
    findAll() {
        return this.cuentasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.cuentasService.findOne(+id);
    }

    @Put(':id')
    @Roles('Administrador') // Admin puede modificar
    update(@Param('id') id: string, @Body() updateCuentaDto: UpdateCuentaDto) {
        return this.cuentasService.update(+id, updateCuentaDto);
    }

    @Patch(':id')
    @Roles('Administrador') // Admin puede modificar
    patchUpdate(@Param('id') id: string, @Body() updateCuentaDto: UpdateCuentaDto) {
        return this.cuentasService.update(+id, updateCuentaDto);
    }

    @Delete(':id')
    @Roles('Administrador') // Admin puede borrar
    remove(@Param('id') id: string) {
        return this.cuentasService.remove(+id);
    }
}
