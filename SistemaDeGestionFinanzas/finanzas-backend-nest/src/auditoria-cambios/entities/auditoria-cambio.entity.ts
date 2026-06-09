import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('auditoria_cambios')
export class AuditoriaCambio {
    @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
    id_auditoria: number;

    @Column({ type: 'varchar', length: 100 })
    tabla_afectada: string;

    @Column({ type: 'varchar', length: 50 })
    accion: string; // CREAR, EDITAR, ELIMINAR

    @Column({ type: 'bigint', nullable: true })
    registro_id: number;

    @Column({ type: 'json', nullable: true })
    valores_anteriores: any;

    @Column({ type: 'json', nullable: true })
    valores_nuevos: any;

    @Column({ type: 'bigint', nullable: true })
    id_usuario: number;

    @CreateDateColumn()
    fecha_cambio: Date;
}
