import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AgenteService } from './agente.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('agente')
@UseGuards(JwtAuthGuard)
export class AgenteController {
    constructor(private readonly agenteService: AgenteService) { }

    @Post('chat')
    async chat(@Req() req: any, @Body('mensaje') mensaje: string) {
        if (!mensaje || mensaje.trim() === '') {
            return { respuesta: 'Por favor, escribe un mensaje válido.' };
        }

        const idUsuario = req.user.id_usuario;
        const respuesta = await this.agenteService.procesarMensaje(idUsuario, mensaje);
        return { respuesta };
    }
}
