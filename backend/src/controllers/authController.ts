
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

// REGISTRAR USUARIO
export const registrarUsuario = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const nombre = typeof req.body.nombre === "string"
            ? req.body.nombre.trim()
            : "";

        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";

        if (!nombre || !email || !password) {
            res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            res.status(400).json({
                mensaje: "El correo electrónico no es válido."
            });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({
                mensaje: "La contraseña debe tener al menos 8 caracteres."
            });
            return;
        }

        const existe = await Usuario.findOne({ email });

        if (existe) {
            res.status(409).json({
                mensaje: "El correo ya está registrado."
            });
            return;
        }

        const passwordCifrada = await bcrypt.hash(password, 12);

        const usuario = await Usuario.create({
            nombre,
            email,
            password: passwordCifrada,
            rol: "cliente"
        });

        // Datos públicos del usuario, sin contraseña
        const usuarioSeguro = {
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol,
            activo: usuario.activo
        };

        res.status(201).json({
            mensaje: "Usuario registrado correctamente.",
            usuario: usuarioSeguro
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar usuario.",
            error: error instanceof Error ? error.message : "Error desconocido"
        });
    }
};


// INICIAR SESIÓN
export const iniciarSesion = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";

        if (!email || !password) {
            res.status(400).json({
                mensaje: "Correo y contraseña son obligatorios."
            });
            return;
        }

        const usuario = await Usuario.findOne({
            email,
            activo: true
        }).select("+password");

        if (!usuario) {
            res.status(401).json({
                mensaje: "Credenciales incorrectas."
            });
            return;
        }

        const passwordCorrecta = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordCorrecta) {
            res.status(401).json({
                mensaje: "Credenciales incorrectas."
            });
            return;
        }

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            throw new Error("JWT_SECRET no está configurado.");
        }

        const token = jwt.sign(
            {
                sub: usuario._id.toString(),
                rol: usuario.rol
            },
            jwtSecret,
            { expiresIn: 7200 }
        );

        // Datos públicos del usuario, sin contraseña
        const usuarioSeguro = {
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol,
            activo: usuario.activo
        };

        res.status(200).json({
            mensaje: "Inicio de sesión exitoso.",
            token,
            usuario: usuarioSeguro
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al iniciar sesión.",
            error: error instanceof Error ? error.message : "Error desconocido"
        });
    }
};
