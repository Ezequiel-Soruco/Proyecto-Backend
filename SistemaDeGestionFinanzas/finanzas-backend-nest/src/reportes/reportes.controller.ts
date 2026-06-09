import { Controller, Get, UseGuards } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reportes')
export class ReportesController {
    constructor(private readonly reportesService: ReportesService) { }

    @Get('balance')
    @UseGuards(JwtAuthGuard)
    getBalance() {
        return this.reportesService.getBalance();
    }

    @Get('resumen-mensual')
    @UseGuards(JwtAuthGuard)
    async getResumenMensual() {
        const data = await this.reportesService.getBalance();
        return data.resumenMensual;
    }

    @Get('saldos-por-cuenta')
    @UseGuards(JwtAuthGuard)
    async getSaldosPorCuenta() {
        const data = await this.reportesService.getBalance();
        return data.saldos;
    }

    // DEBUG ROUTE (sin auth para pruebas)
    @Get('test-balance')
    testBalance() {
        return this.reportesService.getBalance();
    }
}
