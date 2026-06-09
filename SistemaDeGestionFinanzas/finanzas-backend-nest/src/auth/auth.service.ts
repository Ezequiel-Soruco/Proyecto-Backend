import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Sesion } from './entities/sesion.entity';
import { AuditoriaAcceso } from './entities/auditoria-acceso.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(Usuario)
        private usuariosRepository: Repository<Usuario>,
        @InjectRepository(Sesion)
        private sesionesRepository: Repository<Sesion>,
        @InjectRepository(AuditoriaAcceso)
        private auditoriaRepository: Repository<AuditoriaAcceso>,
        private jwtService: JwtService,
    ) { }

    async login(usuario: string, contrasena: string, captchaToken: string, ip: string, userAgent: string) {
        if (!captchaToken || captchaToken.length < 4) {
            throw new UnauthorizedException('Captcha inválido o no proporcionado.');
        }

        const user = await this.usuariosRepository
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.usuariosRoles', 'ur')
            .leftJoinAndSelect('ur.rol', 'r')
            .leftJoinAndSelect('r.permisos', 'p')
            .where('(LOWER(u.nombre_usuario) = LOWER(:usuario) OR LOWER(u.correo_electronico) = LOWER(:usuario))', { usuario })
            .andWhere('u.estado_usuario = :estado', { estado: 'activo' })
            .andWhere('u.fecha_eliminacion IS NULL')
            .getOne();

        if (!user) {
            throw new UnauthorizedException('Credenciales inválidas o usuario inactivo');
        }

        // Verificar contraseña: soporta bcrypt y texto plano (migración automática)
        let isMatch = false;
        const isBcrypt = user.contrasena_encriptada && user.contrasena_encriptada.startsWith('$2');
        if (isBcrypt) {
            isMatch = await bcrypt.compare(contrasena, user.contrasena_encriptada);
        } else {
            isMatch = contrasena === user.contrasena_encriptada;
            if (isMatch) {
                const salt = await bcrypt.genSalt(10);
                user.contrasena_encriptada = await bcrypt.hash(contrasena, salt);
                await this.usuariosRepository.save(user);
            }
        }

        if (!isMatch) {
            await this.auditoriaRepository.save({
                id_usuario: user.id_usuario,
                id_sesion: 'FAILED-' + randomUUID().substring(0, 8),
                direccion_ip: ip,
                nombre_navegador: 'Desconocido',
                agente_usuario: userAgent,
                evento: 'intento_fallido'
            });
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const sessionId = randomUUID();

        // Generar JWT real
        const userRoles = user.usuariosRoles?.map(ur => ur.rol.nombre_rol) || [];
        const userPermissions = Array.from(new Set(
            user.usuariosRoles?.flatMap(ur => ur.rol.permisos?.map(p => p.nombre_permiso) || []) || []
        ));

        const payload = {
            sub: user.id_usuario,
            usuario: user.nombre_usuario,
            correo: user.correo_electronico,
            roles: userRoles,
            permisos: userPermissions
        };
        const token = this.jwtService.sign(payload);

        await this.sesionesRepository.save({
            id_sesion: sessionId,
            id_usuario: user.id_usuario,
            direccion_ip: ip,
            nombre_navegador: 'Browser',
            agente_usuario: userAgent,
            fecha_hora_ingreso: new Date()
        });

        await this.auditoriaRepository.save({
            id_usuario: user.id_usuario,
            id_sesion: sessionId,
            direccion_ip: ip,
            nombre_navegador: 'Browser',
            agente_usuario: userAgent,
            evento: 'ingreso'
        });

        user.fecha_ultimo_ingreso = new Date();
        await this.usuariosRepository.save(user);

        return {
            token,
            session_id: sessionId,
            usuario: user.nombre_usuario,
            id_usuario: user.id_usuario,
            correo: user.correo_electronico,
            nombres: user.nombres_usuario,
            apellidos: user.apellidos_usuario,
            roles: userRoles,
            permisos: userPermissions,
        };
    }

    async logout(sessionId: string) {
        const sesion = await this.sesionesRepository.findOne({ where: { id_sesion: sessionId } });
        if (sesion && !sesion.fecha_hora_salida) {
            sesion.fecha_hora_salida = new Date();
            await this.sesionesRepository.save(sesion);
            await this.auditoriaRepository.save({
                id_usuario: sesion.id_usuario,
                id_sesion: sesion.id_sesion,
                direccion_ip: sesion.direccion_ip,
                nombre_navegador: sesion.nombre_navegador,
                agente_usuario: sesion.agente_usuario,
                evento: 'salida'
            });
        }
        return { ok: true, mensaje: 'Sesión cerrada' };
    }

    getSesiones() {
        return this.sesionesRepository.find({
            relations: ['usuario'],
            order: { fecha_hora_ingreso: 'DESC' }
        });
    }

    getAuditoria() {
        return this.auditoriaRepository.find({
            relations: ['usuario'],
            order: { fecha_hora_evento: 'DESC' }
        });
    }
}
