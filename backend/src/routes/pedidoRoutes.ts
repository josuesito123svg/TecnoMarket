
import { Router } from "express";

import {
    crearPedido,
    listarMisPedidos,
    listarTodosPedidos,
    actualizarEstadoPedido
} from "../controllers/pedidoController.js";

import {
    verificarToken,
    soloAdmin
} from "../middleware/authMiddleware.js";

const router = Router();

// Cliente: crear pedido y consultar sus pedidos
router.post("/", verificarToken, crearPedido);
router.get("/mis-pedidos", verificarToken, listarMisPedidos);

// Administrador: consultar todos los pedidos y cambiar estados
router.get("/", verificarToken, soloAdmin, listarTodosPedidos);
router.patch("/:id/estado", verificarToken, soloAdmin, actualizarEstadoPedido);

export default router;
