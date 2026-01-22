import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./database/db.js";
import userRoutes from "./routes/userRoutes.js";
import cuentasRoutes from "./routes/cuentasRoutes.js";
import movimientosRoutes from "./routes/movimientosRoutes.js";

dotenv.config();

const app= express();   

app.use(cors());
app.use(express.json());
app.use('/user', userRoutes);
app.use('/cuenta', cuentasRoutes);
app.use('/movimiento', movimientosRoutes);

app.get("/", (req, res) => {
    res.send("Hola Mundo");
});

app.listen(process.env.PORT || 3000, () => {
    try {
        db.authenticate();
        console.log(`Servidor corriendo en http://localhost:${process.env.PORT || 3000}`);
    } catch (error) {
        
    }
});
