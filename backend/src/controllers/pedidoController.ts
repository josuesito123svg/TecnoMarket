
import { Request, Response } from "express";
import mongoose from "mongoose";

import Pedido from "../models/Pedido.js";
import Producto from "../models/Producto.js";

interface AuthenticatedRequest extends Request {
    usuario?: {
        id: string;
        rol: "admin" | "cliente";
    };
}

const normalizarId = (id: string | string[] | undefined): string => {
    return Array.isArray(id) ? id[0] ?? "" : id ?? "";
};

// CREAR PEDIDO Y DESCONTAR STOCK
export const crearPedido = async (
    req: Request,
    res: Response
): Promise<void> => {
    const usuario = (req as AuthenticatedRequest).usuario;
    const descontados: Array<{ id: string; cantidad: number }> = [];

    try {
        if (!usuario) {
            res.status(401).json({
                mensaje: "Debes iniciar sesión."
            });
            return;
        }

        const { productos, direccionEnvio, telefonoContacto } = req.body;

        if (
            !Array.isArray(productos) ||
            productos.length === 0 ||
            typeof direccionEnvio !== "string" ||
            !direccionEnvio.trim() ||
            typeof telefonoContacto !== "string" ||
            !telefonoContacto.trim()
        ) {
            res.status(400).json({
                mensaje: "Debes indicar productos, dirección y teléfono."
            });
            return;
        }

        const detalles = [];
        let total = 0;
        const idsUtilizados = new Set<string>();

        for (const item of productos) {
            const productoId = typeof item.productoId === "string"
                ? item.productoId
                : "";

            const cantidad = Number(item.cantidad);

            if (
                !mongoose.Types.ObjectId.isValid(productoId) ||
                !Number.isInteger(cantidad) ||
                cantidad < 1
            ) {
                throw new Error("Producto o cantidad inválidos.");
            }

            if (idsUtilizados.has(productoId)) {
                throw new Error("No repitas el mismo producto en el pedido.");
            }

            idsUtilizados.add(productoId);

            const producto = await Producto.findById(productoId);

            if (!producto || !producto.activo) {
                throw new Error("Uno de los productos no está disponible.");
            }

            if (producto.stock < cantidad) {
                throw new Error(
                    `Stock insuficiente para ${producto.nombre}.`
                );
            }

            // Descuento atómico: evita vender unidades que ya no están disponibles.
            const actualizado = await Producto.findOneAndUpdate(
                {
                    _id: productoId,
                    activo: true,
                    stock: { $gte: cantidad }
                },
                {
                    $inc: { stock: -cantidad }
                },
                { new: true }
            );

            if (!actualizado) {
                throw new Error(
                    `Stock insuficiente para ${producto.nombre}.`
                );
            }

            descontados.push({
                id: productoId,
                cantidad
            });

            const subtotal = producto.precio * cantidad;
            total += subtotal;

            detalles.push({
                producto: producto._id,
                nombreProducto: producto.nombre,
                precio: producto.precio,
                cantidad,
                subtotal
            });
        }

        const nuevoPedido = await Pedido.create({
            usuario: usuario.id,
            productos: detalles,
            total,
            direccionEnvio: direccionEnvio.trim(),
            telefonoContacto: telefonoContacto.trim(),
            estado: "pendiente"
        });

        res.status(201).json({
            mensaje: "Pedido registrado correctamente.",
            pedido: nuevoPedido
        });

    } catch (error) {
        // Si falla el pedido, devolvemos al inventario las unidades descontadas.
        for (const item of descontados) {
            await Producto.updateOne(
                { _id: item.id },
                { $inc: { stock: item.cantidad } }
            );
        }

        res.status(400).json({
            mensaje: "No se pudo registrar el pedido.",
            error: error instanceof Error
                ? error.message
                : "Error desconocido"
        });
    }
};


// LISTAR PEDIDOS DEL CLIENTE AUTENTICADO
export const listarMisPedidos = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const usuario = (req as AuthenticatedRequest).usuario;

        if (!usuario) {
            res.status(401).json({
                mensaje: "Debes iniciar sesión."
            });
            return;
        }

        const pedidos = await Pedido.find({
            usuario: usuario.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            total: pedidos.length,
            pedidos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar tus pedidos."
        });
    }
};


// LISTAR TODOS LOS PEDIDOS (ADMINISTRADOR)
export const listarTodosPedidos = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const pedidos = await Pedido.find()
            .populate("usuario", "nombre email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            total: pedidos.length,
            pedidos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los pedidos."
        });
    }
};


// ACTUALIZAR ESTADO DEL PEDIDO (ADMINISTRADOR)
export const actualizarEstadoPedido = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = normalizarId(req.params.id);
        const estado = req.body.estado;

        const estadosPermitidos = [
            "pendiente",
            "procesando",
            "enviado",
            "entregado",
            "cancelado"
        ];

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                mensaje: "ID de pedido inválido."
            });
            return;
        }

        if (
            typeof estado !== "string" ||
            !estadosPermitidos.includes(estado)
        ) {
            res.status(400).json({
                mensaje: "Estado de pedido inválido."
            });
            return;
        }

        const pedido = await Pedido.findById(id);

        if (!pedido) {
            res.status(404).json({
                mensaje: "Pedido no encontrado."
            });
            return;
        }

        if (pedido.estado === "cancelado") {
            res.status(400).json({
                mensaje: "El pedido ya está cancelado."
            });
            return;
        }

        // Si se cancela, se devuelven las unidades al inventario.
        if (estado === "cancelado") {
            for (const item of pedido.productos) {
                await Producto.updateOne(
                    { _id: item.producto },
                    { $inc: { stock: item.cantidad } }
                );
            }
        }

        pedido.estado = estado as
            "pendiente" | "procesando" | "enviado" |
            "entregado" | "cancelado";

        await pedido.save();

        res.status(200).json({
            mensaje: "Estado del pedido actualizado correctamente.",
            pedido
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al actualizar el pedido."
        });
    }
};
