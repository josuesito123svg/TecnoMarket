
import { Router } from "express";

import {
    crearProducto,
    listarProductos,
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
} from "../controllers/productoController.js";

import {
    verificarToken,
    soloAdmin
} from "../middleware/authMiddleware.js";

const router = Router();

// Consultas públicas del catálogo
router.get("/", listarProductos);
router.get("/:id", obtenerProducto);

// Operaciones protegidas: solo administradores
router.post("/", verificarToken, soloAdmin, crearProducto);
router.put("/:id", verificarToken, soloAdmin, actualizarProducto);
router.delete("/:id", verificarToken, soloAdmin, eliminarProducto);

export default router;
