import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('metas_ahorro')
export class MetaAhorro {
    @PrimaryGeneratedColumn({ name: 'id_meta', type: 'bigint', unsigned: true })
    id_meta: number;

    @Column({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'nombre_meta', type: 'varchar', length: 120 })
    nombre_meta: string;

    @Column({ name: 'descripcion', type: 'varchar', length: 255, nullable: true })
    descripcion: string;

    @Column({ name: 'monto_objetivo', type: 'decimal', precision: 14, scale: 2 })
    monto_objetivo: number;

    @Column({ name: 'monto_actual', type: 'decimal', precision: 14, scale: 2, default: 0 })
    monto_actual: number;

    @Column({ name: 'fecha_objetivo', type: 'date', nullable: true })
    fecha_objetivo: string;

    @Column({ type: 'enum', enum: ['activa', 'completada', 'cancelada'], default: 'activa', name: 'estado' })
    estado: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @ManyToOne(() => Usuario, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;
}
