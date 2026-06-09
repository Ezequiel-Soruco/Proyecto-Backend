import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);

    const sqlPath = path.join(__dirname, '../setup_roles.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Split multiple statements if driver doesn't support them all at once
    // Just replacing the direct query
    try {
        const promises = sql.split(';').map(q => q.trim()).filter(q => q.length > 0).map(q => dataSource.query(q));
        await Promise.all(promises);
        console.log('Seed exitoso');
    } catch (err) {
        console.error('Seed error:', err.message);
    }

    await app.close();
}

bootstrap();
