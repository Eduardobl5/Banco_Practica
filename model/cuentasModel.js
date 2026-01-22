import { DataTypes } from "sequelize";
import db from "../database/db.js";

const cuentasModel = db.define('cuentas', {
    usuario_id: { type: DataTypes.INTEGER},
    numero_cuenta: { type: DataTypes.STRING, unique: true, allowNull: false },
    saldo: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
    estado: {
        type: DataTypes.ENUM("disponible", "asignada"),
        defaultValue: "disponible"
    }
},{
    timestamps: false
})

export default cuentasModel;