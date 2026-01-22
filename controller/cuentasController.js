import { cuentasModel, userModel} from "../relaciones.js";
import db from "../database/db.js";


export const crearCuenta = async (req, res) => {
    const { numero_cuenta, saldo_inicial } = req.body;
    try {
        if
            (!numero_cuenta) {
            return res.status(400).json({ mensaje: "Faltan datos obligatorios" });
        }
        
        const cuentaExistente = await cuentasModel.findOne({ where: { numero_cuenta } });
        if (cuentaExistente) {
            return res.status(400).json({ mensaje: "El número de cuenta ya existe" });
        }

        const nuevaCuenta = await cuentasModel.create({
            numero_cuenta,
            saldo: saldo_inicial
        });
        res.status(201).json({ mensaje: "Cuenta creada exitosamente", cuenta: nuevaCuenta });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }   
}

export const obtenerCuentas = async (req, res) => {
    try {
        const cuentas = await cuentasModel.findAll();
        res.status(200).json({ cuentas });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}
export const obtenerCuentasPorUsuario = async (req, res) => {   
    const { usuario_id } = req.params;
    try {
        const cuentas = await cuentasModel.findAll({ where: { usuario_id } });  
        res.status(200).json({ cuentas });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

export const eliminarCuenta = async (req, res) => { 
    const { id } = req.params;
    try {
        const cuenta = await cuentasModel.findByPk(id); 
        if (!cuenta) {
            return res.status(404).json({ mensaje: "Cuenta no encontrada" });
        }   
        await cuenta.destroy();
        res.status(200).json({ mensaje: "Cuenta eliminada exitosamente" });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}



export const asignarCuentaAUsuario = async (req, res) => {
    const { cuenta_id } = req.params;
    const { usuario_id } = req.body;

    const transaction = await db.transaction();

    try {
        // 1️ Verificar usuario
        const usuario = await userModel.findByPk(usuario_id);
        if (!usuario) {
            await transaction.rollback();
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }

        // 2️ Verificar cuenta disponible
        const cuenta = await cuentasModel.findOne({
            where: {
                id: cuenta_id,
                estado: "disponible"
            },
            transaction
        });

        if (!cuenta) {
            await transaction.rollback();
            return res.status(400).json({
                mensaje: "La cuenta no existe o no está disponible"
            });
        }

        // 3️ Verificar que el usuario no tenga cuenta
        const cuentaUsuario = await cuentasModel.findOne({
            where: { usuario_id },
            transaction
        });

        if (cuentaUsuario) {
            await transaction.rollback();
            return res.status(400).json({
                mensaje: "El usuario ya tiene una cuenta asignada"
            });
        }

        // 4️ Asignar cuenta
        await cuenta.update({
            usuario_id,
            estado: "asignada"
        }, { transaction });

        // 5️ Confirmar
        await transaction.commit();

        res.status(200).json({
            mensaje: "Cuenta asignada correctamente",
            cuenta
        });

    } catch (error) {
        await transaction.rollback();
        res.status(500).json({
            mensaje: "Error del servidor",
            error: error.message
        });
    }
};
