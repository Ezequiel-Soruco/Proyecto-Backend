import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('auditoria_movimientos')
export class AuditoriaMovimiento {
    @PrimaryGeneratedColumn({ name: 'id_auditoria_movimiento', type: 'bigint', unsigned: true })
    id_auditoria_movimiento: number;

    @Column({ name: 'tabla_afectada', type: 'varchar', length: 80 })
    tabla_afectada: string;

    @Column({ name: 'id_registro_afectado', type: 'bigint', unsigned: true })
    id_registro_afectado: number;

    @Column({ type: 'enum', enum: ['INSERT', 'UPDATE', 'DELETE_LOGICO'], name: 'accion' })
    accion: string;

    @Column({ name: 'id_usuario_accion', type: 'bigint', unsigned: true })
    id_usuario_accion: number;

    @Column({ name: 'valor_anterior', type: 'json', nullable: true })
    valor_anterior: any;

    @Column({ name: 'valor_nuevo', type: 'json', nullable: true })
    valor_nuevo: any;

    @CreateDateColumn({ name: 'fecha_accion' })
    fecha_accion: Date;

    @ManyToOne(() => Usuario, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario_accion' })
    usuarioAccion: Usuario;
}
