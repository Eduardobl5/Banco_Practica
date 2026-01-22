import db from "../database/db.js";
import { DataTypes } from "sequelize";

const userModel = db.define('usuarios', {
    nombre: { type: DataTypes.STRING, allowNull: false },
    correo: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    rol: { type: DataTypes.ENUM("usuario", "admin"), defaultValue: "usuario" },

}, {
    timestamps: false

})

export default userModel;