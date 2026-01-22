import { Router } from "express";
import { asignarCuentaAUsuario, crearCuenta, obtenerCuentas } from "../controller/cuentasController.js";

const cuentasRoutes = Router();

cuentasRoutes.post('/crearCuenta', crearCuenta);

cuentasRoutes.get('/obtenerCuentas', obtenerCuentas);

cuentasRoutes.patch('/asignarCuentaAUsuario/:cuenta_id', asignarCuentaAUsuario);

export default cuentasRoutes;