
import { Router } from "express";

import {
    obtenerEstadisticas
} from "../controllers/estadisticaController.js";

import {
    verificarToken,
    soloAdmin
} from "../middleware/authMiddleware.js";

const router = Router();

// CONSULTAR ESTADÍSTICAS: SOLO ADMINISTRADOR
router.get(
    "/",
    verificarToken,
    soloAdmin,
    obtenerEstadisticas
);

export default router;
