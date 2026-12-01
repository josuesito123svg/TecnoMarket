
import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";

export interface Estadisticas {
    productos: {
        total: number;
        activos: number;
        bajoStock: number;
        stockTotal: number;
    };

    pedidos: {
        total: number;
        pendientes: number;
        procesando: number;
        enviados: number;
        entregados: number;
        cancelados: number;
    };

    clientes: {
        conPedidos: number;
    };

    importePedidosNoCancelados: number;

    pedidosPorMes: {
        _id: string;
        total: number;
        cantidad: number;
    }[];
}

@Injectable({
    providedIn: "root"
})
export class EstadisticaService {

    private apiUrl = "https://tecnomarket-api-r45h.onrender.com/api/estadisticas";

    constructor(private http: HttpClient) {}

    obtenerEstadisticas(): Observable<Estadisticas> {

        const token = sessionStorage.getItem("token");

        const headers = new HttpHeaders({
            Authorization: `Bearer ${token || ""}`
        });

        return this.http.get<Estadisticas>(
            this.apiUrl,
            { headers }
        );
    }
}
