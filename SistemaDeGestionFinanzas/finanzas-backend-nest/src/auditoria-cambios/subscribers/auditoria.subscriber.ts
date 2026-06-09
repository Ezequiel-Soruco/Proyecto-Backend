import {
    EventSubscriber,
    EntitySubscriberInterface,
    InsertEvent,
    UpdateEvent,
    RemoveEvent,
    Connection
} from 'typeorm';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/typeorm';
import { requestContext } from '../../common/request-context';
import { AuditoriaCambio } from '../entities/auditoria-cambio.entity';

@Injectable()
@EventSubscriber()
export class AuditoriaSubscriber implements EntitySubscriberInterface, OnModuleInit {
    constructor(@InjectConnection() private readonly connection: Connection) { }

    onModuleInit() {
        this.connection.subscribers.push(this);
    }

    // Ignoramos auditorías, tokens y sesiones para no hacer ruido
    private isAuditable(event: any): boolean {
        if (!event.metadata || !event.metadata.tableName) return false;
        const ignoradas = ['auditoria_cambios', 'auditoria_accesos', 'sesiones', 'tokens_recuperacion'];
        return !ignoradas.includes(event.metadata.tableName);
    }

    private getUserId(): number | undefined {
        const store = requestContext.getStore();
        return store?.userId || undefined;
    }

    private getPrimaryKey(event: any, entity: any): number | undefined {
        if (!entity) return undefined;
        for (const col of event.metadata.primaryColumns) {
            if (entity[col.propertyName]) return entity[col.propertyName];
        }
        return undefined;
    }

    async afterInsert(event: InsertEvent<any>) {
        if (!this.isAuditable(event)) return;

        const repository = event.connection.getRepository(AuditoriaCambio);
        await repository.insert({
            tabla_afectada: event.metadata.tableName,
            accion: 'CREAR',
            registro_id: this.getPrimaryKey(event, event.entity),
            valores_anteriores: undefined,
            valores_nuevos: event.entity || undefined,
            id_usuario: this.getUserId(),
        });
    }

    async afterUpdate(event: UpdateEvent<any>) {
        if (!this.isAuditable(event) || !event.entity) return;

        const updatedColumns = event.updatedColumns.map(col => col.propertyName);

        // Detectar eliminación lógica: si fecha_eliminacion se está poniendo en un valor no-nulo
        const isSoftDelete = updatedColumns.includes('fecha_eliminacion') &&
            event.entity?.fecha_eliminacion != null;

        if (isSoftDelete) {
            // Log como ELIMINAR con los datos anteriores al borrado
            const repository = event.connection.getRepository(AuditoriaCambio);
            await repository.insert({
                tabla_afectada: event.metadata.tableName,
                accion: 'ELIMINAR',
                registro_id: this.getPrimaryKey(event, event.databaseEntity || event.entity),
                valores_anteriores: event.databaseEntity || undefined,
                valores_nuevos: undefined,
                id_usuario: this.getUserId(),
            });
            return;
        }

        // Cambio normal: capturar solo los campos que cambiaron
        const diffOld: any = {};
        const diffNew: any = {};

        updatedColumns.forEach(key => {
            if (event.databaseEntity) diffOld[key] = event.databaseEntity[key];
            if (event.entity) diffNew[key] = event.entity[key];
        });

        const repository = event.connection.getRepository(AuditoriaCambio);
        await repository.insert({
            tabla_afectada: event.metadata.tableName,
            accion: 'EDITAR',
            registro_id: this.getPrimaryKey(event, event.databaseEntity || event.entity),
            valores_anteriores: Object.keys(diffOld).length ? diffOld : undefined,
            valores_nuevos: Object.keys(diffNew).length ? diffNew : undefined,
            id_usuario: this.getUserId(),
        });
    }

    async afterRemove(event: RemoveEvent<any>) {
        if (!this.isAuditable(event)) return;
        const repository = event.connection.getRepository(AuditoriaCambio);
        await repository.insert({
            tabla_afectada: event.metadata.tableName,
            accion: 'ELIMINAR',
            registro_id: this.getPrimaryKey(event, event.databaseEntity || event.entity),
            valores_anteriores: event.databaseEntity || event.entity || undefined,
            valores_nuevos: undefined,
            id_usuario: this.getUserId(),
        });
    }
}
