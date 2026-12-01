import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";

import {
    AbstractControl,
    FormBuilder,
    FormGroup,
    ValidationErrors,
    Validators
} from "@angular/forms";

import {
    ProductoService,
    Producto,
    DatosProducto
} from "./services/producto.service";

import { AuthService } from "./services/auth.service";

import {
    PedidoService,
    Pedido,
    EstadoPedido
} from "./services/pedido.service";

import {
    EstadisticaService,
    Estadisticas
} from "./services/estadistica.service";

interface DatoGrafico {
    etiqueta: string;
    total: number;
    cantidad: number;
}

// VALIDADOR PERSONALIZADO PARA STOCK ENTERO Y NO NEGATIVO
function validarStockEntero(
    control: AbstractControl
): ValidationErrors | null {

    if (control.value === null || control.value === "") {
        return null;
    }

    const valor = Number(control.value);

    return Number.isInteger(valor) && valor >= 0
        ? null
        : { stockInvalido: true };
}

@Component({
    selector: "app-dashboard",
    templateUrl: "./app.component.html",
    styleUrls: ["./app.component.css"]
})
export class DashboardComponent implements OnInit {

    title = "TecnoMarket";

    // FORMULARIOS REACTIVOS
    formLogin!: FormGroup;
    formProducto!: FormGroup;

    // PRODUCTOS
    productos: Producto[] = [];
    cargandoProductos = false;
    errorProductos = "";

    // AUTENTICACIÓN
    sesionActiva = false;
    errorLogin = "";
    iniciandoSesion = false;
    nombreAdmin = "Administrador";

    // FORMULARIO DE PRODUCTOS
    mostrarFormularioProducto = false;
    productoEditandoId: string | null = null;
    guardandoProducto = false;

    mensajeProducto = "";
    errorFormulario = "";

    // PEDIDOS
    pedidos: Pedido[] = [];
    cargandoPedidos = false;
    errorPedidos = "";
    mensajePedido = "";

    // ESTADÍSTICAS
    estadisticas: Estadisticas = {
        productos: {
            total: 0,
            activos: 0,
            bajoStock: 0,
            stockTotal: 0
        },
        pedidos: {
            total: 0,
            pendientes: 0,
            procesando: 0,
            enviados: 0,
            entregados: 0,
            cancelados: 0
        },
        clientes: {
            conPedidos: 0
        },
        importePedidosNoCancelados: 0,
        pedidosPorMes: []
    };

    cargandoEstadisticas = false;
    errorEstadisticas = "";

    graficoVentas: DatoGrafico[] = [];

    constructor(
        private router: Router,
        private fb: FormBuilder,
        private productoService: ProductoService,
        private authService: AuthService,
        private pedidoService: PedidoService,
        private estadisticaService: EstadisticaService
    ) {

        // FORMULARIO REACTIVO DE LOGIN
        this.formLogin = this.fb.group({
            email: [
                "",
                [
                    Validators.required,
                    Validators.email
                ]
            ],
            password: [
                "",
                Validators.required
            ]
        });

        // FORMULARIO REACTIVO DE PRODUCTOS
        this.formProducto = this.fb.group({
            nombre: [
                "",
                [
                    Validators.required,
                    Validators.minLength(2)
                ]
            ],
            descripcion: [""],
            precio: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],
            stock: [
                0,
                [
                    Validators.required,
                    Validators.min(0),
                    validarStockEntero
                ]
            ],
            categoria: [
                "",
                Validators.required
            ],
            activo: [true]
        });
    }

    ngOnInit(): void {

        const token = this.authService.obtenerToken();
        const usuarioGuardado = sessionStorage.getItem("usuario");

        if (token && usuarioGuardado) {

            try {

                const usuario = JSON.parse(usuarioGuardado);

                if (usuario.rol === "admin" && usuario.activo) {

                    this.sesionActiva = true;
                    this.nombreAdmin = usuario.nombre;

                    this.cargarDatosDashboard();

                    if (this.router.url === "/login") {
                        this.router.navigate(["/admin"]);
                    }

                } else {
                    this.authService.cerrarSesion();
                }

            } catch {
                this.authService.cerrarSesion();
            }
        }
    }

    // =================================
    // CARGA GENERAL DEL DASHBOARD
    // =================================

    cargarDatosDashboard(): void {
        this.cargarProductos();
        this.cargarPedidos();
        this.cargarEstadisticas();
    }

    // =================================
    // AUTENTICACIÓN
    // =================================

    iniciarSesion(): void {

        this.errorLogin = "";
        this.formLogin.markAllAsTouched();

        if (this.formLogin.invalid) {
            this.errorLogin =
                "Ingresa un correo válido y tu contraseña.";
            return;
        }

        const valores = this.formLogin.getRawValue();

        this.iniciandoSesion = true;

        this.authService.iniciarSesion(
            String(valores.email).trim(),
            String(valores.password)
        ).subscribe({

            next: (respuesta) => {

                this.iniciandoSesion = false;

                if (
                    respuesta.usuario.rol !== "admin" ||
                    !respuesta.usuario.activo
                ) {

                    this.authService.cerrarSesion();

                    this.errorLogin =
                        "Esta cuenta no tiene permisos de administrador.";

                    return;
                }

                this.sesionActiva = true;
                this.nombreAdmin = respuesta.usuario.nombre;

                this.formLogin.reset({
                    email: "",
                    password: ""
                });

                this.cargarDatosDashboard();
                this.router.navigate(["/admin"]);
            },

            error: (error) => {

                this.iniciandoSesion = false;

                this.errorLogin =
                    error.error?.mensaje ||
                    "No se pudo iniciar sesión. Verifica tus credenciales.";
            }
        });
    }

    cerrarSesion(): void {

        this.authService.cerrarSesion();

        this.sesionActiva = false;
        this.productos = [];
        this.pedidos = [];

        this.cancelarFormulario();

        this.formLogin.reset({
            email: "",
            password: ""
        });

        this.router.navigate(["/login"]);
    }

    // =================================
    // GESTIÓN DE PRODUCTOS
    // =================================

    cargarProductos(): void {

        this.cargandoProductos = true;
        this.errorProductos = "";

        this.productoService.listar().subscribe({

            next: (respuesta) => {

                this.productos = respuesta.productos;
                this.cargandoProductos = false;
            },

            error: (error) => {

                console.error("Error al cargar productos:", error);

                this.errorProductos =
                    "No se pudieron cargar los productos.";

                this.cargandoProductos = false;
            }
        });
    }

    nuevoProducto(): void {

        this.productoEditandoId = null;

        this.formProducto.reset({
            nombre: "",
            descripcion: "",
            precio: 0,
            stock: 0,
            categoria: "",
            activo: true
        });

        this.formProducto.markAsPristine();
        this.formProducto.markAsUntouched();

        this.errorFormulario = "";
        this.mensajeProducto = "";

        this.mostrarFormularioProducto = true;
    }

    editarProducto(producto: Producto): void {

        this.productoEditandoId = producto._id;

        this.formProducto.reset({
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            precio: producto.precio,
            stock: producto.stock,
            categoria: producto.categoria,
            activo: producto.activo
        });

        this.formProducto.markAsPristine();
        this.formProducto.markAsUntouched();

        this.errorFormulario = "";
        this.mensajeProducto = "";

        this.mostrarFormularioProducto = true;
    }

    cancelarFormulario(): void {

        this.mostrarFormularioProducto = false;
        this.productoEditandoId = null;

        this.formProducto.reset({
            nombre: "",
            descripcion: "",
            precio: 0,
            stock: 0,
            categoria: "",
            activo: true
        });

        this.formProducto.markAsPristine();
        this.formProducto.markAsUntouched();

        this.errorFormulario = "";
    }

    guardarProducto(): void {

        this.errorFormulario = "";
        this.mensajeProducto = "";

        this.formProducto.markAllAsTouched();

        if (this.formProducto.invalid) {

            this.errorFormulario =
                "Revisa los campos. El nombre, la categoría y el precio son obligatorios. El stock debe ser un entero no negativo.";

            return;
        }

        const valores = this.formProducto.getRawValue();

        const datos: DatosProducto = {

            nombre: String(valores.nombre).trim(),

            descripcion:
                String(valores.descripcion || "").trim(),

            precio: Number(valores.precio),

            stock: Number(valores.stock),

            categoria: String(valores.categoria).trim(),

            activo: Boolean(valores.activo)
        };

        this.guardandoProducto = true;

        const solicitud = this.productoEditandoId
            ? this.productoService.actualizar(
                this.productoEditandoId,
                datos
            )
            : this.productoService.crear(datos);

        solicitud.subscribe({

            next: (respuesta) => {

                this.guardandoProducto = false;
                this.mensajeProducto = respuesta.mensaje;

                this.cancelarFormulario();

                this.cargarProductos();
                this.cargarEstadisticas();
            },

            error: (error) => {

                this.guardandoProducto = false;

                this.errorFormulario =
                    error.error?.mensaje ||
                    "No se pudo guardar el producto.";
            }
        });
    }

    eliminarProducto(producto: Producto): void {

        const confirmar = confirm(
            `¿Estás seguro de eliminar "${producto.nombre}"?`
        );

        if (!confirmar) return;

        this.mensajeProducto = "";
        this.errorFormulario = "";

        this.productoService.eliminar(producto._id).subscribe({

            next: (respuesta) => {

                this.mensajeProducto = respuesta.mensaje;

                this.cargarProductos();
                this.cargarEstadisticas();
            },

            error: (error) => {

                this.errorFormulario =
                    error.error?.mensaje ||
                    "No se pudo eliminar el producto.";
            }
        });
    }

    // =================================
    // GESTIÓN DE PEDIDOS
    // =================================

    cargarPedidos(): void {

        this.cargandoPedidos = true;
        this.errorPedidos = "";

        this.pedidoService.listarPedidos().subscribe({

            next: (respuesta) => {

                this.pedidos = respuesta.pedidos;
                this.cargandoPedidos = false;
            },

            error: (error) => {

                console.error("Error al cargar pedidos:", error);

                this.errorPedidos =
                    error.error?.mensaje ||
                    "No se pudieron cargar los pedidos.";

                this.cargandoPedidos = false;
            }
        });
    }

    cambiarEstadoPedido(
        pedido: Pedido,
        nuevoEstado: string
    ): void {

        const estadosPermitidos: EstadoPedido[] = [
            "pendiente",
            "procesando",
            "enviado",
            "entregado",
            "cancelado"
        ];

        if (!estadosPermitidos.includes(nuevoEstado as EstadoPedido)) {
            return;
        }

        const estado = nuevoEstado as EstadoPedido;

        if (pedido.estado === "cancelado") {
            return;
        }

        if (estado === "cancelado") {

            const confirmar = confirm(
                "¿Deseas cancelar este pedido? Las unidades serán devueltas al inventario."
            );

            if (!confirmar) {
                this.cargarPedidos();
                return;
            }
        }

        this.errorPedidos = "";
        this.mensajePedido = "";

        this.pedidoService.actualizarEstado(
            pedido._id,
            estado
        ).subscribe({

            next: (respuesta) => {

                this.mensajePedido = respuesta.mensaje;

                this.cargarPedidos();
                this.cargarEstadisticas();

                if (estado === "cancelado") {
                    this.cargarProductos();
                }
            },

            error: (error) => {

                this.errorPedidos =
                    error.error?.mensaje ||
                    "No se pudo actualizar el pedido.";

                this.cargarPedidos();
            }
        });
    }

    claseEstado(estado: EstadoPedido): string {

        switch (estado) {

            case "pendiente":
                return "pending";

            case "procesando":
            case "enviado":
                return "process";

            case "entregado":
                return "completed";

            case "cancelado":
                return "pending";

            default:
                return "pending";
        }
    }

    // =================================
    // ESTADÍSTICAS
    // =================================

    cargarEstadisticas(): void {

        this.cargandoEstadisticas = true;
        this.errorEstadisticas = "";

        this.estadisticaService.obtenerEstadisticas().subscribe({

            next: (respuesta) => {

                this.estadisticas = respuesta;

                this.construirGrafico(
                    respuesta.pedidosPorMes || []
                );

                this.cargandoEstadisticas = false;
            },

            error: (error) => {

                console.error(
                    "Error al consultar estadísticas:",
                    error
                );

                this.errorEstadisticas =
                    "No se pudieron actualizar las estadísticas.";

                this.cargandoEstadisticas = false;
            }
        });
    }

    construirGrafico(
        datos: Estadisticas["pedidosPorMes"]
    ): void {

        const resultado: DatoGrafico[] = [];
        const ahora = new Date();

        for (let i = 5; i >= 0; i--) {

            const fecha = new Date(
                ahora.getFullYear(),
                ahora.getMonth() - i,
                1
            );

            const anio = fecha.getFullYear();

            const mes = String(
                fecha.getMonth() + 1
            ).padStart(2, "0");

            const clave = `${anio}-${mes}`;

            const encontrado = datos.find(
                item => item._id === clave
            );

            const etiqueta = new Intl.DateTimeFormat(
                "es-PE",
                { month: "short" }
            ).format(fecha);

            resultado.push({

                etiqueta: etiqueta.replace(".", ""),

                total: encontrado?.total ?? 0,

                cantidad: encontrado?.cantidad ?? 0
            });
        }

        this.graficoVentas = resultado;
    }

    alturaGrafico(valor: number): number {

        const maximo = Math.max(
            ...this.graficoVentas.map(item => item.total),
            1
        );

        if (valor <= 0) return 4;

        return Math.max(
            8,
            (valor / maximo) * 100
        );
    }

    obtenerCantidadClientes(): number {
        return this.estadisticas.clientes.conPedidos;
    }
}