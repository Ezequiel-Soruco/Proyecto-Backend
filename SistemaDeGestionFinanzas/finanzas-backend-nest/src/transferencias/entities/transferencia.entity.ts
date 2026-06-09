import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('transferencias')
export class Transferencia {
    @PrimaryGeneratedColumn({ name: 'id_transferencia', type: 'bigint', unsigned: true })
    id_transferencia: number;

    @Column({ name: 'referencia_transferencia', type: 'varchar', length: 50, unique: true })
    referencia_transferencia: string;

    @Column({ name: 'id_cuenta_origen', type: 'bigint', unsigned: true })
    id_cuenta_origen: number;

    @Column({ name: 'id_cuenta_destino', type: 'bigint', unsigned: true })
    id_cuenta_destino: number;

    @Column({ name: 'id_usuario_registro', type: 'bigint', unsigned: true })
    id_usuario_registro: number;

    @Column({ name: 'monto_transferencia', type: 'decimal', precision: 14, scale: 2 })
    monto_transferencia: number;

    @Column({ name: 'descripcion_transferencia', type: 'varchar', length: 255, nullable: true })
    descripcion_transferencia: string;

    @Column({ type: 'enum', enum: ['pendiente', 'completada', 'anulada'], default: 'completada', name: 'estado_transferencia' })
    estado_transferencia: string;

    @Column({ name: 'fecha_transferencia', type: 'datetime' })
    fecha_transferencia: Date;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @Column({ name: 'id_usuario_elimino', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_elimino: number;

    @ManyToOne(() => Cuenta, cu => cu.transferenciasOrigen, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_cuenta_origen' })
    cuentaOrigen: Cuenta;

    @ManyToOne(() => Cuenta, cu => cu.transferenciasDestino, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_cuenta_destino' })
    cuentaDestino: Cuenta;

    @ManyToOne(() => Usuario, usr => usr.transferencias, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario_registro' })
    usuarioRegistro: Usuario;
}
