import { Entity, Column, CreateDateColumn, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Usuario } from './usuario.entity';
import { Rol } from '../../roles/entities/rol.entity';

@Entity('usuarios_roles')
export class UsuarioRol {
    @PrimaryColumn({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @PrimaryColumn({ name: 'id_rol', type: 'bigint', unsigned: true })
    id_rol: number;

    @CreateDateColumn({ name: 'fecha_asignacion' })
    fecha_asignacion: Date;

    @Column({ name: 'activo', type: 'boolean', default: true })
    activo: boolean;

    @ManyToOne(() => Usuario, (usuario: Usuario) => usuario.usuariosRoles, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;

    @ManyToOne(() => Rol, (rol: Rol) => rol.usuariosRoles, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_rol' })
    rol: Rol;
}
