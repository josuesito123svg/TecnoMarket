
import { Request, Response } from "express";

import Producto from "../models/Producto.js";
import Pedido from "../models/Pedido.js";

export const obtenerEstadisticas = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const fechaInicio = new Date();

        fechaInicio.setDate(1);
        fechaInicio.setHours(0, 0, 0, 0);
        fechaInicio.setMonth(fechaInicio.getMonth() - 5);

        const [
            totalProductos,
            productosActivos,
            productosBajoStock,
            resultadoStock,
            totalPedidos,
            pedidosPendientes,
            pedidosProcesando,
            pedidosEnviados,
            pedidosEntregados,
            pedidosCancelados,
            resultadoImporte,
            clientes,
            pedidosPorMes
        ] = await Promise.all([

            Producto.countDocuments(),

            Producto.countDocuments({
                activo: true
            }),

            Producto.countDocuments({
                activo: true,
                stock: { $lte: 5 }
            }),

            Producto.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$stock" }
                    }
                }
            ]),

            Pedido.countDocuments(),

            Pedido.countDocuments({
                estado: "pendiente"
            }),

            Pedido.countDocuments({
                estado: "procesando"
            }),

            Pedido.countDocuments({
                estado: "enviado"
            }),

            Pedido.countDocuments({
                estado: "entregado"
            }),

            Pedido.countDocuments({
                estado: "cancelado"
            }),

            Pedido.aggregate([
                {
                    $match: {
                        estado: { $ne: "cancelado" }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$total" }
                    }
                }
            ]),

            Pedido.distinct("usuario"),

            Pedido.aggregate([
                {
                    $match: {
                        estado: { $ne: "cancelado" },
                        createdAt: { $gte: fechaInicio }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m",
                                date: "$createdAt"
                            }
                        },
                        total: { $sum: "$total" },
                        cantidad: { $sum: 1 }
                    }
                },
                {
                    $sort: { _id: 1 }
                }
            ])
        ]);

        res.status(200).json({
            mensaje: "Estadísticas obtenidas correctamente",

            productos: {
                total: totalProductos,
                activos: productosActivos,
                bajoStock: productosBajoStock,
                stockTotal: resultadoStock[0]?.total ?? 0
            },

            pedidos: {
                total: totalPedidos,
                pendientes: pedidosPendientes,
                procesando: pedidosProcesando,
                enviados: pedidosEnviados,
                entregados: pedidosEntregados,
                cancelados: pedidosCancelados
            },

            clientes: {
                conPedidos: clientes.length
            },

            importePedidosNoCancelados:
                resultadoImporte[0]?.total ?? 0,

            pedidosPorMes
        });

    } catch (error) {
        console.error("Error al obtener estadísticas:", error);

        res.status(500).json({
            mensaje: "Error al consultar las estadísticas."
        });
    }
};
