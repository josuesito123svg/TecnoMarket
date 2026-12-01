import { Schema, model } from "mongoose";

export interface IUsuario {
    nombre: string;
    email: string;
    password: string;
    rol: "admin" | "cliente";
    activo: boolean;
}

const usuarioSchema = new Schema<IUsuario>(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        rol: {
            type: String,
            enum: ["admin", "cliente"],
            default: "cliente"
        },
        activo: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const Usuario = model<IUsuario>("Usuario", usuarioSchema);

export default Usuario;