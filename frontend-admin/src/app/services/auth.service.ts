
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";

export interface UsuarioSesion {
    _id: string;
    nombre: string;
    email: string;
    rol: "admin" | "cliente";
    activo: boolean;
}

export interface RespuestaLogin {
    mensaje: string;
    token: string;
    usuario: UsuarioSesion;
}

@Injectable({
    providedIn: "root"
})
export class AuthService {

    private apiUrl = "https://tecnomarket-api-r45h.onrender.com/api/auth";

    constructor(private http: HttpClient) {}

    iniciarSesion(
        email: string,
        password: string
    ): Observable<RespuestaLogin> {

        return this.http.post<RespuestaLogin>(
            `${this.apiUrl}/login`,
            { email, password }
        ).pipe(
            tap(respuesta => {
                sessionStorage.setItem(
                    "token",
                    respuesta.token
                );

                sessionStorage.setItem(
                    "usuario",
                    JSON.stringify(respuesta.usuario)
                );
            })
        );
    }

    obtenerToken(): string | null {
        return sessionStorage.getItem("token");
    }

    cerrarSesion(): void {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
    }
}
