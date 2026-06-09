import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { Transaccion } from '../../transacciones/entities/transaccion.entity';

@Entity('categorias')
export class Categoria {
    @PrimaryGeneratedColumn({ name: 'id_categoria', type: 'bigint', unsigned: true })
    id_categoria: number;

    @Column({ name: 'nombre_categoria', type: 'varchar', length: 80 })
    nombre_categoria: string;

    @Column({ type: 'enum', enum: ['ingreso', 'gasto'], name: 'tipo_categoria' })
    tipo_categoria: string;

    @Column({ name: 'color_hex_categoria', type: 'char', length: 7, default: '#999999' })
    color_hex_categoria: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @DeleteDateColumn({ name: 'fecha_eliminacion', nullable: true })
    fecha_eliminacion: Date;

    @Column({ name: 'id_usuario_elimino', type: 'bigint', unsigned: true, nullable: true })
    id_usuario_elimino: number;

    @OneToMany(() => Transaccion, trx => trx.categoria)
    transacciones: Transaccion[];
}
