import Router from 'express';
import { actualizarPerfil, eliminarUsuario, loginUsuario, obtenerPerfil, obtenerUsuarios, registroUsuario } from '../controller/userController.js';

const userRoutes = Router();

userRoutes.post('/registro', registroUsuario);
userRoutes.post('/login', loginUsuario);

userRoutes.get('/perfil/:id', obtenerPerfil);
userRoutes.get('/obtenerUsuarios', obtenerUsuarios);

userRoutes.put('/actualizarPerfil', actualizarPerfil);
userRoutes.delete('/eliminarUsuario', eliminarUsuario);


export default userRoutes;