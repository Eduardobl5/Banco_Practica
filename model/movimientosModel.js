import { DataTypes } from "sequelize";
import db from "../database/db.js";

const movimientosModel = db.define('movimientos', {
    cuenta_id: { type: DataTypes.INTEGER, allowNull: false },
    tipo: { type: DataTypes.ENUM('deposito','transferencia_entrada','transferencia_salida'), allowNull: false },
    monto: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    descripcion: { type: DataTypes.STRING },
    cuenta_relacionada: { type: DataTypes.STRING },
}, {
    timestamps: false
}) 

export default movimientosModel;