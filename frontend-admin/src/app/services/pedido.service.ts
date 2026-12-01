
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";

export type EstadoPedido =
    | "pendiente"
    | "procesando"
    | "enviado"
    | "entregado"
    | "cancelado";

export interface ProductoPedido {
    producto: string;
    nombreProducto: string;
    precio: number;
    cantidad: number;
    subtotal: number;
}

export interface UsuarioPedido {
    _id: string;
    nombre: string;
    email: string;
}

export interface Pedido {
    _id: string;
    usuario: UsuarioPedido;
    productos: ProductoPedido[];
    total: number;
    direccionEnvio: string;
    telefonoContacto: string;
    estado: EstadoPedido;
    createdAt: string;
}

export interface RespuestaPedidos {
    total: number;
    pedidos: Pedido[];
}

@Injectable({
    providedIn: "root"
})
export class PedidoService {

    private apiUrl = "https://tecnomarket-api-r45h.onrender.com/api/pedidos";

    constructor(private http: HttpClient) {}

    private obtenerHeaders(): HttpHeaders {
        const token = sessionStorage.getItem("token");

        return new HttpHeaders({
            Authorization: `Bearer ${token || ""}`
        });
    }

    listarPedidos(): Observable<RespuestaPedidos> {
        return this.http.get<RespuestaPedidos>(
            this.apiUrl,
            { headers: this.obtenerHeaders() }
        );
    }

    actualizarEstado(
        id: string,
        estado: EstadoPedido
    ): Observable<any> {
        return this.http.patch(
            `${this.apiUrl}/${id}/estado`,
            { estado },
            { headers: this.obtenerHeaders() }
        );
    }
}
