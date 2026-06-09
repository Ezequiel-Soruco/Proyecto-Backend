import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('presupuestos')
export class Presupuesto {
    @PrimaryGeneratedColumn({ name: 'id_presupuesto', type: 'bigint', unsigned: true })
    id_presupuesto: number;

    @Column({ name: 'id_categoria', type: 'bigint', unsigned: true })
    id_categoria: number;

    @Column({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'mes_anio', type: 'char', length: 7 }) // formato: YYYY-MM
    mes_anio: string;

    @Column({ name: 'monto_limite', type: 'decimal', precision: 14, scale: 2 })
    monto_limite: number;

    @Column({ type: 'enum', enum: ['activo', 'cerrado'], default: 'activo', name: 'estado' })
    estado: string;

    @Column({ name: 'descripcion', type: 'varchar', length: 255, nullable: true })
    descripcion: string;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @UpdateDateColumn({ name: 'fecha_actualizacion' })
    fecha_actualizacion: Date;

    @ManyToOne(() => Categoria, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_categoria' })
    categoria: Categoria;

    @ManyToOne(() => Usuario, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;
}
