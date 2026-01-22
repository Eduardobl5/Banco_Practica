import db from "../database/db.js";
import { cuentasModel, movimientosModel } from "../relaciones.js";


export const realizarDeposito = async (req, res) => {
    const { cuenta_id } = req.params;
    const { monto } = req.body;

    if (!monto || monto <= 0) {
        return res.status(400).json({
            mensaje: "El monto debe ser mayor a 0"
        });
    }

    const transaction = await db.transaction();

    try {
        // 1️⃣ Buscar cuenta
        const cuenta = await cuentasModel.findByPk(cuenta_id, { transaction });
        if (!cuenta) {
            await transaction.rollback();
            return res.status(404).json({ mensaje: "Cuenta no encontrada" });
        }

        // 2️⃣ Actualizar saldo
        cuenta.saldo = Number(cuenta.saldo) + Number(monto);
        await cuenta.save({ transaction });

        // 3️⃣ Registrar movimiento
        await movimientosModel.create({
            cuenta_id,
            tipo: "deposito",
            monto,
            descripcion: "Depósito realizado",
            cuenta_relacionada: "cajero automático"
        }, { transaction });

        // 4️⃣ Confirmar todo
        await transaction.commit();

        res.status(200).json({
            mensaje: "Depósito realizado exitosamente",
            saldo_actual: cuenta.saldo
        });

    } catch (error) {
        await transaction.rollback();
        res.status(500).json({
            mensaje: "Error en el servidor",
            error: error.message
        });
    }
};


export const obtenerMovimientosPorCuenta = async (req, res) => {
    const { cuenta_id } = req.params;   
    try {
        const movimientos = await movimientosModel.findAll({
            where: { cuenta_id },
            order: [['id', 'DESC']]
        });
        res.status(200).json(movimientos);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error en el servidor",   
            error: error.message
        });
    }
};


export const realizarTransferencia = async (req, res) => {
    const transaction = await db.transaction();

    const validarTransferencia = ({ origen, destino, monto }) => {
        if (!origen) throw new Error("Cuenta origen no existe");
        if (!destino) throw new Error("Cuenta destino no existe");
        if (origen.estado !== "asignada") throw new Error("Cuenta origen no asignada");
        if (destino.estado !== "asignada") throw new Error("Cuenta destino no asignada");
        if (origen.id === destino.id) throw new Error("Cuenta origen y destino iguales");
        if (monto <= 0) throw new Error("Monto inválido");
        if (Number(origen.saldo) < Number(monto)) throw new Error("Saldo insuficiente");
    };

    try {

        const { cuenta_origen_id, cuenta_destino_id, monto } = req.body;

        const cuenta_origen = await cuentasModel.findByPk(cuenta_origen_id, { transaction });
        const cuenta_destino = await cuentasModel.findByPk(cuenta_destino_id, { transaction });


        validarTransferencia({ origen: cuenta_origen, destino: cuenta_destino, monto });

        cuenta_origen.saldo -= Number(monto);
        cuenta_destino.saldo += Number(monto);

        await cuenta_origen.save({ transaction });
        await cuenta_destino.save({ transaction });

        await movimientosModel.bulkCreate([
            {
                cuenta_id: cuenta_origen.id,
                tipo: "transferencia_salida",
                monto,
                cuenta_relacionada: cuenta_destino.id
            },
            {
                cuenta_id: cuenta_destino.id,
                tipo: "transferencia_entrada",
                monto,
                cuenta_relacionada: cuenta_origen.id
            }
        ], { transaction });

        await transaction.commit();
        return res.status(200).json({ mensaje: "Transferencia exitosa" });

    } catch (error) {
        await transaction.rollback();
        return res.status(400).json({ mensaje: error.message });
    }
};

