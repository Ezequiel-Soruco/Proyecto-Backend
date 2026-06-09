import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('sesiones')
export class Sesion {
    @PrimaryColumn({ name: 'id_sesion', type: 'char', length: 36 })
    id_sesion: string;

    @Column({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'direccion_ip', type: 'varchar', length: 45 })
    direccion_ip: string;

    @Column({ name: 'nombre_navegador', type: 'varchar', length: 60 })
    nombre_navegador: string;

    @Column({ name: 'agente_usuario', type: 'varchar', length: 255 })
    agente_usuario: string;

    @Column({ name: 'fecha_hora_ingreso', type: 'datetime' })
    fecha_hora_ingreso: Date;

    @Column({ name: 'fecha_hora_salida', type: 'datetime', nullable: true })
    fecha_hora_salida: Date;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @ManyToOne(() => Usuario, usuario => usuario.sesiones, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;
}
