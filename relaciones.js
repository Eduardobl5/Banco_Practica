import userModel from "./model/userModel.js";
import cuentasModel from "./model/cuentasModel.js";
import movimientosModel from "./model/movimientosModel.js";

// Relación Usuario - Cuenta
//hasOne: relacion de uno a uno
//hasMany: relacion de uno a muchos
//belongsTo: pertenece a 
//

// Un usuario tiene UNA cuenta
userModel.hasOne(cuentasModel, {
    foreignKey: "usuario_id"
});

cuentasModel.belongsTo(userModel, {
    foreignKey: "usuario_id"
});

// Una cuenta tiene MUCHOS movimientos
cuentasModel.hasMany(movimientosModel, {
    foreignKey: "cuenta_id"
});

movimientosModel.belongsTo(cuentasModel, {
    foreignKey: "cuenta_id"
});

export {
    userModel,
    cuentasModel,
    movimientosModel
};