import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { UsuarioRol } from './usuario-rol.entity';
import { Sesion } from '../../auth/entities/sesion.entity';
import { AuditoriaAcceso } from '../../auth/entities/auditoria-acceso.entity';
import { TokenRecuperacion } from '../../auth/entities/token-recuperacion.entity';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';
import { Transaccion } from '../../transacciones/entities/transaccion.entity';
import { Transferencia } from '../../transferencias/entities/transferencia.entity';

@Entity('usuarios')
export class Usuario {
    @PrimaryGeneratedColumn({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'nombres_usuario', type: 'varchar', length: 80 })
    nombres_usuario: string;

    @Column({ name: 'apellidos_usuario', type: 'varchar', length: 80 })
    apellidos_usuario: string;

    @Column({ name: 'correo_electronico', type: 'varchar', length: 120, unique: true })
    correo_electronico: string;

    @Column({ name: 'nombre_usuario', type: 'varchar', length: 40, unique: true })
    nombre_usuario: string;

    @Column({ name: 'contrasena_encriptada', type: 'varchar', length: 255 })
    contrasena_encriptada: string;

    @Column({ type: 'enum', enum: ['débil', 'intermedio', 'fuerte'], name: 'nivel_seguridad_contrasena' })
    nivel_seguridad_contrasena: string;

    @Column({ type: 'enum', enum: ['activo', 'bloqueado', 'inactivo'], default: 'activo', name: 'estado_usuario' })
    estado_usuario: string;

    @Column({ name: 'fecha_ultimo_ingreso', type: 'datetime', nullable: true })
    fecha_ultimo_ingreso: Date;

    @Column({ name: 'intentos_fallidos', type: 'int', default: 0 })
    intentos_fallidos: number;

    @Column({ name: 'requiere_cambio_contrasena', type: 'boolean', default: false })
    requiere_cambio_contrasena: boolean;

    @Column({ name: 'captcha_habilitado', type: 'boolean', default: true })
    captcha_habilitado: boolean;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @Column({ name: 'id_usuario_elimino', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_elimino: number;

    @OneToMany(() => UsuarioRol, (usuarioRol: UsuarioRol) => usuarioRol.usuario)
    usuariosRoles: UsuarioRol[];

    @OneToMany(() => Sesion, (sesion: Sesion) => sesion.usuario)
    sesiones: Sesion[];

    @OneToMany(() => AuditoriaAcceso, (aud: AuditoriaAcceso) => aud.usuario)
    auditoriasAccesos: AuditoriaAcceso[];

    @OneToMany(() => TokenRecuperacion, (tk: TokenRecuperacion) => tk.usuario)
    tokensRecuperacion: TokenRecuperacion[];

    @OneToMany(() => Cuenta, (cu: Cuenta) => cu.usuarioPropietario)
    cuentas: Cuenta[];

    @OneToMany(() => Transaccion, (trx: Transaccion) => trx.usuarioRegistro)
    transacciones: Transaccion[];

    @OneToMany(() => Transferencia, (trf: Transferencia) => trf.usuarioRegistro)
    transferencias: Transferencia[];
}
