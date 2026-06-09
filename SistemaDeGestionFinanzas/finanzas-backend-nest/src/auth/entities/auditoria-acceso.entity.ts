import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('auditoria_accesos')
export class AuditoriaAcceso {
    @PrimaryGeneratedColumn({ name: 'id_auditoria_acceso', type: 'bigint', unsigned: true })
    id_auditoria_acceso: number;

    @Column({ name: 'id_usuario', type: 'bigint', unsigned: true })
    id_usuario: number;

    @Column({ name: 'id_sesion', type: 'char', length: 36 })
    id_sesion: string;

    @Column({ name: 'direccion_ip', type: 'varchar', length: 45 })
    direccion_ip: string;

    @Column({ name: 'nombre_navegador', type: 'varchar', length: 80 })
    nombre_navegador: string;

    @Column({ name: 'agente_usuario', type: 'varchar', length: 255 })
    agente_usuario: string;

    @Column({ type: 'enum', enum: ['ingreso', 'salida', 'intento_fallido'], name: 'evento' })
    evento: string;

    @CreateDateColumn({ name: 'fecha_hora_evento' })
    fecha_hora_evento: Date;

    @ManyToOne(() => Usuario, (usuario: Usuario) => usuario.auditoriasAccesos, { onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: Usuario;
}
