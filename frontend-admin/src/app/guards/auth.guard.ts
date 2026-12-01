
import { Injectable } from "@angular/core";
import {
    CanActivate,
    Router,
    UrlTree
} from "@angular/router";

@Injectable({
    providedIn: "root"
})
export class AuthGuard implements CanActivate {

    constructor(private router: Router) {}

    canActivate(): boolean | UrlTree {

        const token = sessionStorage.getItem("token");
        const usuarioGuardado = sessionStorage.getItem("usuario");

        if (!token || !usuarioGuardado) {
            return this.router.createUrlTree(["/login"]);
        }

        try {
            const usuario = JSON.parse(usuarioGuardado);

            if (
                usuario.rol === "admin" &&
                usuario.activo === true
            ) {
                return true;
            }

        } catch {
            // Sesión inválida
        }

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");

        return this.router.createUrlTree(["/login"]);
    }
}
