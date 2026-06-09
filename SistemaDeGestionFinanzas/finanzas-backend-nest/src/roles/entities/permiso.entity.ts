import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany } from 'typeorm';
import { Rol } from './rol.entity';

@Entity('permisos')
export class Permiso {
    @PrimaryGeneratedColumn({ name: 'id_permiso', type: 'bigint', unsigned: true })
    id_permiso: number;

    @Column({ name: 'nombre_permiso', type: 'varchar', length: 80, unique: true })
    nombre_permiso: string;

    @Column({ name: 'descripcion_permiso', type: 'varchar', length: 255, nullable: true })
    descripcion_permiso: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @ManyToMany(() => Rol, (rol: Rol) => rol.permisos)
    roles: Rol[];
}
