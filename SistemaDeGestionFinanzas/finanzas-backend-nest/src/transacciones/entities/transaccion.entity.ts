import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('transacciones')
export class Transaccion {
    @PrimaryGeneratedColumn({ name: 'id_transaccion', type: 'bigint', unsigned: true })
    id_transaccion: number;

    @Column({ name: 'referencia_transaccion', type: 'varchar', length: 50, unique: true })
    referencia_transaccion: string;

    @Column({ name: 'id_cuenta', type: 'bigint', unsigned: true })
    id_cuenta: number;

    @Column({ name: 'id_categoria', type: 'bigint', unsigned: true })
    id_categoria: number;

    @Column({ name: 'id_usuario_registro', type: 'bigint', unsigned: true })
    id_usuario_registro: number;

    @Column({ name: 'fecha_transaccion', type: 'datetime' })
    fecha_transaccion: Date;

    @Column({ name: 'descripcion_transaccion', type: 'varchar', length: 255, nullable: true })
    descripcion_transaccion: string;

    @Column({ name: 'monto_transaccion', type: 'decimal', precision: 14, scale: 2 })
    monto_transaccion: number;

    @Column({ type: 'enum', enum: ['ingreso', 'gasto'], name: 'tipo_transaccion' })
    tipo_transaccion: string;

    @Column({ type: 'enum', enum: ['pendiente', 'confirmada', 'anulada'], default: 'confirmada', name: 'estado_transaccion' })
    estado_transaccion: string;

    @Column({ name: 'url_comprobante', type: 'varchar', length: 255, nullable: true })
    url_comprobante: string;

    @Column({ name: 'observaciones', type: 'varchar', length: 255, nullable: true })
    observaciones: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @Column({ name: 'id_usuario_elimino', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_elimino: number;

    @ManyToOne(() => Cuenta, cu => cu.transacciones, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_cuenta' })
    cuenta: Cuenta;

    @ManyToOne(() => Categoria, cat => cat.transacciones, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_categoria' })
    categoria: Categoria;

    @ManyToOne(() => Usuario, usr => usr.transacciones, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario_registro' })
    usuarioRegistro: Usuario;
}
