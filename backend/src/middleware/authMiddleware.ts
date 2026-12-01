
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AuthenticatedRequest extends Request {
    usuario?: {
        id: string;
        rol: "admin" | "cliente";
    };
}

// VERIFICAR TOKEN JWT
export const verificarToken = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    const token = authHeader?.startsWith("Bearer ")
        ? authHeader.substring(7)
        : "";

    if (!token) {
        res.status(401).json({
            mensaje: "Acceso denegado. Se requiere autenticación."
        });
        return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        res.status(500).json({
            mensaje: "Error de configuración del servidor."
        });
        return;
    }

    try {
        const decoded = jwt.verify(token, jwtSecret);

        if (typeof decoded === "string") {
            res.status(401).json({
                mensaje: "Token inválido."
            });
            return;
        }

        const rol = decoded.rol;

        if (
            typeof decoded.sub !== "string" ||
            (rol !== "admin" && rol !== "cliente")
        ) {
            res.status(401).json({
                mensaje: "Token inválido."
            });
            return;
        }

        (req as AuthenticatedRequest).usuario = {
            id: decoded.sub,
            rol
        };

        next();

    } catch (error) {
        res.status(401).json({
            mensaje: "Token inválido o expirado."
        });
    }
};

// VERIFICAR ROL DE ADMINISTRADOR
export const soloAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const usuario = (req as AuthenticatedRequest).usuario;

    if (!usuario || usuario.rol !== "admin") {
        res.status(403).json({
            mensaje: "Acceso restringido a administradores."
        });
        return;
    }

    next();
};
