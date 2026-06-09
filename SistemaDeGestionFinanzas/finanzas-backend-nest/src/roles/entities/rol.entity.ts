import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { Permiso } from './permiso.entity';
import { UsuarioRol } from '../../usuarios/entities/usuario-rol.entity';

@Entity('roles')
export class Rol {
    @PrimaryGeneratedColumn({ name: 'id_rol', type: 'bigint', unsigned: true })
    id_rol: number;

    @Column({ name: 'nombre_rol', type: 'varchar', length: 50, unique: true })
    nombre_rol: string;

    @Column({ name: 'descripcion_rol', type: 'varchar', length: 255, nullable: true })
    descripcion_rol: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @ManyToMany(() => Permiso, (permiso: Permiso) => permiso.roles)
    @JoinTable({
        name: 'roles_permisos',
        joinColumn: { name: 'id_rol', referencedColumnName: 'id_rol' },
        inverseJoinColumn: { name: 'id_permiso', referencedColumnName: 'id_permiso' },
    })
    permisos: Permiso[];

    @OneToMany(() => UsuarioRol, (usuarioRol: UsuarioRol) => usuarioRol.rol)
    usuariosRoles: UsuarioRol[];
}
