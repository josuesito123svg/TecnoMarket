
import { Request, Response } from "express";
import mongoose from "mongoose";
import Producto, { IProducto } from "../models/Producto.js";

// Normalizar el ID recibido desde Express
const normalizarId = (id: string | string[] | undefined): string => {
    return Array.isArray(id) ? id[0] ?? "" : id ?? "";
};

// REGISTRAR PRODUCTO
export const crearProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const { nombre, descripcion, precio, stock, categoria } =
            req.body as Partial<IProducto>;

        if (
            !nombre?.trim() ||
            !categoria?.trim() ||
            precio === undefined ||
            !Number.isFinite(Number(precio)) ||
            Number(precio) < 0
        ) {
            res.status(400).json({
                mensaje: "Nombre, categoría y precio válido son obligatorios."
            });
            return;
        }

        const nuevoProducto = await Producto.create({
            nombre: nombre.trim(),
            descripcion: descripcion || "",
            precio: Number(precio),
            stock: stock ?? 0,
            categoria: categoria.trim()
        });

        res.status(201).json({
            mensaje: "Producto registrado correctamente",
            producto: nuevoProducto
        });

    } catch (error) {
        res.status(400).json({
            mensaje: "Error al registrar producto",
            error: error instanceof Error ? error.message : "Error desconocido"
        });
    }
};

// LISTAR PRODUCTOS
export const listarProductos = async (req: Request, res: Response): Promise<void> => {
    try {
        const buscar = typeof req.query.buscar === "string"
            ? req.query.buscar.trim()
            : "";

        const categoria = typeof req.query.categoria === "string"
            ? req.query.categoria.trim()
            : "";

        const filtro: Record<string, unknown> = {};

        if (buscar) {
            filtro.nombre = { $regex: buscar, $options: "i" };
        }

        if (categoria) {
            filtro.categoria = categoria;
        }

        const productos = await Producto.find(filtro).sort({ createdAt: -1 });

        res.status(200).json({
            total: productos.length,
            productos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar productos"
        });
    }
};

// OBTENER PRODUCTO POR ID
export const obtenerProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = normalizarId(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ mensaje: "ID de producto inválido" });
            return;
        }

        const producto = await Producto.findById(id);

        if (!producto) {
            res.status(404).json({ mensaje: "Producto no encontrado" });
            return;
        }

        res.status(200).json(producto);

    } catch (error) {
        res.status(500).json({ mensaje: "Error al consultar producto" });
    }
};

// ACTUALIZAR PRODUCTO
export const actualizarProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = normalizarId(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ mensaje: "ID de producto inválido" });
            return;
        }

        const campos = [
            "nombre", "descripcion", "precio",
            "stock", "categoria", "activo"
        ];

        const actualizacion: Record<string, unknown> = {};

        for (const campo of campos) {
            if (req.body[campo] !== undefined) {
                actualizacion[campo] = req.body[campo];
            }
        }

        if (Object.keys(actualizacion).length === 0) {
            res.status(400).json({ mensaje: "No hay datos para actualizar" });
            return;
        }

        const producto = await Producto.findByIdAndUpdate(
            id,
            actualizacion,
            { new: true, runValidators: true }
        );

        if (!producto) {
            res.status(404).json({ mensaje: "Producto no encontrado" });
            return;
        }

        res.status(200).json({
            mensaje: "Producto actualizado correctamente",
            producto
        });

    } catch (error) {
        res.status(400).json({
            mensaje: "Error al actualizar producto",
            error: error instanceof Error ? error.message : "Error desconocido"
        });
    }
};

// ELIMINAR PRODUCTO
export const eliminarProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = normalizarId(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ mensaje: "ID de producto inválido" });
            return;
        }

        const producto = await Producto.findByIdAndDelete(id);

        if (!producto) {
            res.status(404).json({ mensaje: "Producto no encontrado" });
            return;
        }

        res.status(200).json({
            mensaje: "Producto eliminado correctamente"
        });

    } catch (error) {
        res.status(500).json({ mensaje: "Error al eliminar producto" });
    }
};
