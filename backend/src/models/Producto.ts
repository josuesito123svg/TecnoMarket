
import { Schema, model } from "mongoose";

// Interfaz para definir los datos del producto
export interface IProducto {
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria: string;
    activo: boolean;
}

// Esquema de MongoDB
const productoSchema = new Schema<IProducto>(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        descripcion: {
            type: String,
            default: ""
        },
        precio: {
            type: Number,
            required: true,
            min: 0
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        categoria: {
            type: String,
            required: true,
            trim: true
        },
        activo: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Crear el modelo Producto
const Producto = model<IProducto>(
    "Producto",
    productoSchema
);

export default Producto;
