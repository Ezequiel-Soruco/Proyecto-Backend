import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Usuario } from './entities/usuario.entity';
import { RegisterUsuarioDto } from './dto/register-usuario.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
    constructor(
        @InjectRepository(Usuario)
        private usuariosRepository: Repository<Usuario>,
        private dataSource: DataSource
    ) { }

    calcularNivelSeguridad(pass: string): string {
        const tieneMayuscula = /[A-Z]/.test(pass);
        const tieneMinuscula = /[a-z]/.test(pass);
        const tieneNumero = /[0-9]/.test(pass);
        const tieneEspecial = /[^A-Za-z0-9]/.test(pass);
        const longitudDigna = pass.length >= 8;

        let score = 0;
        if (tieneMayuscula) score++;
        if (tieneMinuscula) score++;
        if (tieneNumero) score++;
        if (tieneEspecial) score++;
        if (longitudDigna) score++;

        if (score <= 2) return 'débil';
        if (score === 3 || score === 4) return 'intermedio';
        return 'fuerte';
    }

    async registrar(dto: RegisterUsuarioDto) {
        // Verificar si existe
        const existe = await this.usuariosRepository.findOne({
            where: [
                { correo_electronico: dto.correo_electronico },
                { nombre_usuario: dto.nombre_usuario }
            ]
        });

        if (existe) {
            throw new BadRequestException('El usuario o correo electrónico ya existen');
        }

        const nivel_seguridad = this.calcularNivelSeguridad(dto.contrasena);
        const salt = await bcrypt.genSalt(10);
        const contrasena_encriptada = await bcrypt.hash(dto.contrasena, salt);

        const nuevoUsuario = this.usuariosRepository.create({
            nombres_usuario: dto.nombres_usuario,
            apellidos_usuario: dto.apellidos_usuario,
            correo_electronico: dto.correo_electronico,
            nombre_usuario: dto.nombre_usuario,
            contrasena_encriptada,
            nivel_seguridad_contrasena: nivel_seguridad,
            estado_usuario: 'activo'
        });

        const guardado = await this.usuariosRepository.save(nuevoUsuario);
        return {
            mensaje: 'Usuario registrado exitosamente',
            usuario: guardado.nombre_usuario,
            nivel_seguridad
        };
    }

    async findAll() {
        const rawUsuarios = await this.usuariosRepository
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.usuariosRoles', 'ur')
            .leftJoinAndSelect('ur.rol', 'r')
            .where('u.estado_usuario = :estado', { estado: 'activo' })
            .orderBy('u.id_usuario', 'DESC')
            .getMany();

        return rawUsuarios.map(u => ({
            id_usuario: Number(u.id_usuario),
            nombres_usuario: u.nombres_usuario,
            apellidos_usuario: u.apellidos_usuario,
            nombre_usuario: u.nombre_usuario,
            correo_electronico: u.correo_electronico,
            estado_usuario: u.estado_usuario,
            nombre_rol: u.usuariosRoles?.length > 0 ? u.usuariosRoles[0].rol.nombre_rol : 'Sin rol'
        }));
    }   // <- cierre de findAll()

    async obtenerPerfil(id: number) {
        const user = await this.usuariosRepository.findOne({ where: { id_usuario: id } });
        if (!user) throw new BadRequestException('Usuario no encontrado');
        return { nombres_usuario: user.nombres_usuario, apellidos_usuario: user.apellidos_usuario, nombre_usuario: user.nombre_usuario, correo_electronico: user.correo_electronico };
    }

    async actualizarPerfil(id: number, dto: any) {

        const user = await this.usuariosRepository.findOne({ where: { id_usuario: id } });
        if (!user) throw new BadRequestException('Usuario no encontrado');

        if (dto.nombres_usuario) user.nombres_usuario = dto.nombres_usuario;
        if (dto.apellidos_usuario) user.apellidos_usuario = dto.apellidos_usuario;

        if (dto.contrasena_nueva) {
            // Verificar contraseña actual
            const isBcrypt = user.contrasena_encriptada?.startsWith('$2');
            let valid = false;
            if (isBcrypt) {
                valid = await bcrypt.compare(dto.contrasena_actual, user.contrasena_encriptada);
            } else {
                valid = dto.contrasena_actual === user.contrasena_encriptada;
            }
            if (!valid) throw new BadRequestException('La contraseña actual es incorrecta');
            const salt = await bcrypt.genSalt(10);
            user.contrasena_encriptada = await bcrypt.hash(dto.contrasena_nueva, salt);
        }

        const saved = await this.usuariosRepository.save(user);
        return { nombre_usuario: saved.nombre_usuario, nombres_usuario: saved.nombres_usuario, apellidos_usuario: saved.apellidos_usuario };
    }

    async actualizarRol(id: number, nombre_rol: string) {
        // Encontramos el ID del rol por su nombre
        const roles = await this.dataSource.query(`SELECT id_rol FROM roles WHERE nombre_rol = ?`, [nombre_rol]);
        if (!roles || roles.length === 0) {
            throw new BadRequestException('Rol no válido');
        }
        const id_rol = roles[0].id_rol;

        // Limpiamos los roles actuales del usuario
        await this.dataSource.query(`DELETE FROM usuarios_roles WHERE id_usuario = ?`, [id]);

        // Asignamos el nuevo rol
        await this.dataSource.query(`INSERT INTO usuarios_roles (id_usuario, id_rol) VALUES (?, ?)`, [id, id_rol]);

        return { mensaje: 'Rol asignado exitosamente', nuevo_rol: nombre_rol };
    }
}
