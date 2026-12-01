
import { setServers } from "node:dns";

import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import conectarMongoDB from "./src/config/database.js";

import productoRoutes from "./src/routes/productoRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import pedidoRoutes from "./src/routes/pedidoRoutes.js";
import estadisticaRoutes from "./src/routes/estadisticaRoutes.js";

// Corregir resolución DNS de Node.js en Windows
setServers(["8.8.8.8", "8.8.4.4"]);

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// MIDDLEWARES
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10kb" }));

// RUTA PRINCIPAL
app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        mensaje: "Bienvenido a TecnoMarket",
        estado: "Servidor activo"
    });
});

// VERIFICAR API
app.get("/api/health", (req: Request, res: Response) => {
    res.status(200).json({
        proyecto: "TecnoMarket",
        mensaje: "API funcionando correctamente",
        estado: "OK"
    });
});

// RUTAS DEL SISTEMA
app.use("/api/productos", productoRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/pedidos", pedidoRoutes);
app.use("/api/estadisticas", estadisticaRoutes);

// INICIAR SERVIDOR
const iniciarServidor = async (): Promise<void> => {
    try {
        await conectarMongoDB();

        app.listen(PORT, () => {
            console.log(
                `Servidor TecnoMarket activo en http://localhost:${PORT}`
            );

            console.log("Productos: /api/productos");
            console.log("Autenticación: /api/auth");
            console.log("Pedidos: /api/pedidos");
            console.log("Estadísticas: /api/estadisticas");
        });

    } catch (error) {
        console.error("Error al iniciar TecnoMarket:", error);
        process.exit(1);
    }
};

iniciarServidor();
