import { cuentasModel, userModel } from "../relaciones.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

// Registro de usuario
export const registroUsuario = async(req, res) => {
    const { nombre, correo, password } = req.body;

    try {
        // Verificar si el usuario ya existe
        const usuarioExistente = await userModel.findOne({ where: { correo } });
        if (usuarioExistente) {
            return res.status(400).json({ mensaje: "El correo ya está registrado" });
        }   
        // Hashear la contraseña
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);   
        // Crear el nuevo usuario
        const nuevoUsuario = await userModel.create({
            nombre,
            correo,
            password: hashedPassword
        });   
        const {password: _, ...usuarioSinPassword} = nuevoUsuario.toJSON();
        res.status(201).json({ mensaje: "Usuario registrado exitosamente", usuarioSinPassword });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

// Login de usuario
export const loginUsuario = async(req, res) => {
    const { correo, password } = req.body;  
    try {
        // Verificar si el usuario existe
        const usuario = await userModel.findOne({ where: { correo } });
        if (!usuario) {
            return res.status(400).json({ mensaje: "Credenciales inválidas" });
        }
        // Verificar la contraseña
        const isMatch = await bcrypt.compare(password, usuario.password);
        if (!isMatch) {
            return res.status(400).json({ mensaje: "Credenciales inválidas" });
        }
        // Crear el token JWT
        const token = jwt.sign(
            { id: usuario.id, correo: usuario.correo, rol: usuario.rol },

            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );   
        res.status(200).json({ mensaje: "Login exitoso", token });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

//obtener usuarios
export const obtenerUsuarios = async(req, res) => {
    try {
        const usuarios = await userModel.findAll({
            attributes: { exclude: ['password'] } // Excluir la contraseña
        });
        const cuentas = await cuentasModel.findAll();
        // Mapear las cuentas a sus respectivos usuarios
        const usuariosConCuentas = usuarios.map(usuario => {
            const cuenta = cuentas.find(cuenta => cuenta.usuario_id === usuario.id);
            return {
                ...usuario.dataValues,
                cuenta: cuenta || null // Agregar la cuenta al objeto usuario
            };
        });
        res.status(200).json({ usuarios: usuariosConCuentas });
    }
    catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

// Obtener perfil de usuario
export const obtenerPerfil = async(req, res) => {
    const {id} = req.params; // Suponiendo que el middleware de autenticación agrega el usuario a req.user
    try {
        const usuario = await userModel.findByPk(id, {
            attributes: { exclude: ['password'] } // Excluir la contraseña
        });
        const cuenta = await cuentasModel.findOne({ where: { usuario_id: id } });
        usuario.dataValues.cuenta = cuenta; // Agregar la cuenta al objeto usuario
        if (!usuario) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        
        res.status(200).json({ usuario });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

// Actualizar perfil de usuario 
export const actualizarPerfil = async(req, res) => {
    const {id} = req.params; // Suponiendo que el middleware de autenticación agrega el usuario a req.user
    const { nombre, correo } = req.body;  
    try {
        const usuario = await userModel.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        // Actualizar los campos permitidos
        usuario.nombre = nombre || usuario.nombre;
        usuario.correo = correo || usuario.correo;   
        await usuario.save();   
        res.status(200).json({ mensaje: "Perfil actualizado exitosamente", usuario });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

// Eliminar usuario 
export const eliminarUsuario = async(req, res) => {
    const {id} = req.params;
    try {
        const usuario = await userModel.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        await usuario.destroy();
        res.status(200).json({ mensaje: "Usuario eliminado exitosamente" });
    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
}

