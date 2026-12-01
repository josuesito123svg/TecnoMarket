
import { Schema, model, Types } from "mongoose";

export type EstadoPedido =
    | "pendiente"
    | "procesando"
    | "enviado"
    | "entregado"
    | "cancelado";

export interface IDetallePedido {
    producto: Types.ObjectId;
    nombreProducto: string;
    precio: number;
    cantidad: number;
    subtotal: number;
}

export interface IPedido {
    usuario: Types.ObjectId;
    productos: IDetallePedido[];
    total: number;
    direccionEnvio: string;
    telefonoContacto: string;
    estado: EstadoPedido;
}

const detallePedidoSchema = new Schema<IDetallePedido>(
    {
        producto: {
            type: Schema.Types.ObjectId,
            ref: "Producto",
            required: true
        },
        nombreProducto: {
            type: String,
            required: true
        },
        precio: {
            type: Number,
            required: true,
            min: 0
        },
        cantidad: {
            type: Number,
            required: true,
            min: 1
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { _id: false }
);

const pedidoSchema = new Schema<IPedido>(
    {
        usuario: {
            type: Schema.Types.ObjectId,
            ref: "Usuario",
            required: true
        },
        productos: {
            type: [detallePedidoSchema],
            required: true
        },
        total: {
            type: Number,
            required: true,
            min: 0
        },
        direccionEnvio: {
            type: String,
            required: true,
            trim: true
        },
        telefonoContacto: {
            type: String,
            required: true,
            trim: true
        },
        estado: {
            type: String,
            enum: [
                "pendiente",
                "procesando",
                "enviado",
                "entregado",
                "cancelado"
            ],
            default: "pendiente"
        }
    },
    { timestamps: true }
);

const Pedido = model<IPedido>("Pedido", pedidoSchema);

export default Pedido;
