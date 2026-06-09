import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Transaccion } from '../../transacciones/entities/transaccion.entity';
import { Transferencia } from '../../transferencias/entities/transferencia.entity';

@Entity('cuentas')
export class Cuenta {
    @PrimaryGeneratedColumn({ name: 'id_cuenta', type: 'bigint', unsigned: true })
    id_cuenta: number;

    @Column({ name: 'id_usuario_propietario', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_propietario: number;

    @Column({ name: 'numero_cuenta', type: 'varchar', length: 30, unique: true, nullable: true })
    numero_cuenta: string;

    @Column({ name: 'nombre_cuenta', type: 'varchar', length: 80 })
    nombre_cuenta: string;

    @Column({ type: 'enum', enum: ['banco', 'caja', 'otro', 'ahorro', 'corriente'], default: 'otro', name: 'tipo_cuenta' })
    tipo_cuenta: string;

    @Column({ name: 'codigo_moneda', type: 'char', length: 3, default: 'BOB' })
    codigo_moneda: string;

    @Column({ name: 'saldo_inicial_cuenta', type: 'decimal', precision: 14, scale: 2, default: 0.00 })
    saldo_inicial_cuenta: number;

    @Column({ type: 'enum', enum: ['activa', 'bloqueada', 'cerrada'], default: 'activa', name: 'estado_cuenta' })
    estado_cuenta: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @Column({ name: 'id_usuario_elimino', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_elimino: number;

    @ManyToOne(() => Usuario, usuario => usuario.cuentas, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario_propietario' })
    usuarioPropietario: Usuario;

    @OneToMany(() => Transaccion, trans => trans.cuenta)
    transacciones: Transaccion[];

    @OneToMany(() => Transferencia, trf => trf.cuentaOrigen)
    transferenciasOrigen: Transferencia[];

    @OneToMany(() => Transferencia, trf => trf.cuentaDestino)
    transferenciasDestino: Transferencia[];
}
