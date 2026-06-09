// server.js
import express from 'express';
import cors from 'cors';

import CategoriasRouter from './routes/CategoriasRoute.js';
import CuentasRouter from './routes/CuentasRoute.js';
import TransaccionesRouter from './routes/TransaccionesRoute.js';
import ReportesRouter from './routes/ReportesRoute.js';
import AuthRouter from './routes/AuthRoute.js';
import UsuariosRouter from './routes/UsuariosRoute.js';
import RolesRouter from './routes/RolesRoute.js';

import { initBrowser } from './services/pdf.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => res.json({ ok: true, name: 'API finanzas_app' }));

app.use('/categorias', CategoriasRouter);
app.use('/cuentas', CuentasRouter);
app.use('/transacciones', TransaccionesRouter);
app.use('/reportes', ReportesRouter);
app.use('/auth', AuthRouter);
app.use('/usuarios', UsuariosRouter);
app.use('/roles', RolesRouter);
app.use('/uploads', express.static('uploads'));
const PORT = 3005;
app.listen(PORT, async () => {
    console.log(`API corriendo en http://localhost:${PORT}`);
    
    await initBrowser();
});
