
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";

export interface Producto {
    _id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria: string;
    activo: boolean;
}

export type DatosProducto = Omit<Producto, "_id">;

export interface RespuestaProductos {
    total: number;
    productos: Producto[];
}

export interface RespuestaOperacion {
    mensaje: string;
    producto?: Producto;
}

@Injectable({
    providedIn: "root"
})
export class ProductoService {

    private apiUrl = "https://tecnomarket-api-r45h.onrender.com/api/productos";

    constructor(private http: HttpClient) {}

    private obtenerHeaders(): HttpHeaders {
        const token = sessionStorage.getItem("token");

        return new HttpHeaders({
            Authorization: `Bearer ${token || ""}`
        });
    }

    listar(): Observable<RespuestaProductos> {
        return this.http.get<RespuestaProductos>(this.apiUrl);
    }

    crear(datos: DatosProducto): Observable<RespuestaOperacion> {
        return this.http.post<RespuestaOperacion>(
            this.apiUrl,
            datos,
            { headers: this.obtenerHeaders() }
        );
    }

    actualizar(
        id: string,
        datos: DatosProducto
    ): Observable<RespuestaOperacion> {
        return this.http.put<RespuestaOperacion>(
            `${this.apiUrl}/${id}`,
            datos,
            { headers: this.obtenerHeaders() }
        );
    }

    eliminar(id: string): Observable<RespuestaOperacion> {
        return this.http.delete<RespuestaOperacion>(
            `${this.apiUrl}/${id}`,
            { headers: this.obtenerHeaders() }
        );
    }
}
