import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { RegisterUsuarioDto } from './dto/register-usuario.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('usuarios')
export class UsuariosController {
    constructor(private readonly usuariosService: UsuariosService) { }

    // Endpoint público: cualquier persona puede registrarse
    @Post('registro')
    registrar(@Body() body: RegisterUsuarioDto) {
        return this.usuariosService.registrar(body);
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('Administrador') // Solo Admin puede listar todos
    findAll() {
        return this.usuariosService.findAll();
    }

    @Get(':id/perfil')
    @UseGuards(JwtAuthGuard)
    obtenerPerfil(@Param('id') id: string) {
        return this.usuariosService.obtenerPerfil(Number(id));
    }

    @Put(':id/perfil')
    @UseGuards(JwtAuthGuard)
    actualizarPerfil(@Param('id') id: string, @Body() body: any) {
        return this.usuariosService.actualizarPerfil(Number(id), body);
    }

    @Put(':id/rol')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('Administrador') // Solo Admin puede asignar roles
    actualizarRol(@Param('id') id: string, @Body('nombre_rol') nombre_rol: string) {
        return this.usuariosService.actualizarRol(Number(id), nombre_rol);
    }
}
