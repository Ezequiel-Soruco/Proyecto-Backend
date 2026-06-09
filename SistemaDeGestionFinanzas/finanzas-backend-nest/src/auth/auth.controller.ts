import { Controller, Post, Body, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Get('captcha')
    getCaptcha() {
        // Simulación: Genera un texto para que el frontend pida ingresar.
        const char = Math.random().toString(36).substring(2, 8).toUpperCase();
        return { captcha_text: char, mensaje: 'Simulación de backend para resolver Captcha' };
    }

    @Post('login')
    login(@Body() body: LoginDto, @Req() req: any) {
        return this.authService.login(
            body.usuario,
            body.contrasena,
            body.captchaToken || '',
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'unknown'
        );
    }

    @Post('logout')
    logout(@Body() body: any) {
        return this.authService.logout(body.session_id);
    }

    @Get('sesiones')
    getSesiones() {
        return this.authService.getSesiones();
    }

    @Get('auditoria')
    getAuditoria() {
        return this.authService.getAuditoria();
    }
}
