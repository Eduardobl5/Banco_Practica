import { Router } from "express";
import { obtenerMovimientosPorCuenta, realizarDeposito, realizarTransferencia } from "../controller/moviminetosController.js";

const movimientosRoutes = Router();

movimientosRoutes.post('/realizarDeposito/:cuenta_id', realizarDeposito);
movimientosRoutes.post('/realizarTransferencia', realizarTransferencia);

movimientosRoutes.get('/obtenerMovimientos/:cuenta_id', obtenerMovimientosPorCuenta);

export default movimientosRoutes;