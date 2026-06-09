import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('tokens_recuperacion')
export class TokenRecuperacion {
    @PrimaryGeneratedColumn({ name: 'id_token', type: 'bigint', unsigned: true })
    id_token: number;

    @Column({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'token', type: 'varchar', length: 255, unique: true })
    token: string;

    @Column({ name: 'fecha_expiracion', type: 'datetime' })
    fecha_expiracion: Date;

    @Column({ name: 'usado', type: 'boolean', default: false })
    usado: boolean;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fecha_creacion: Date;

    @ManyToOne(() => Usuario, (usuario: Usuario) => usuario.tokensRecuperacion, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;
}
