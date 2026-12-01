
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import type { ReactNode } from "react";

const API_BASE = "https://tecnomarket-api-r45h.onrender.com";

export interface ProductoTienda {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  activo: boolean;
}

export interface UsuarioSesion {
  _id: string;
  nombre: string;
  email: string;
  rol: "admin" | "cliente";
  activo: boolean;
}

export interface ItemCarrito {
  producto: ProductoTienda;
  cantidad: number;
}

interface DatosAutenticacion {
  mensaje: string;
  token: string;
  usuario: UsuarioSesion;
}

interface StoreContextValue {
  usuario: UsuarioSesion | null;
  token: string;
  carrito: ItemCarrito[];
  cantidadCarrito: number;
  totalCarrito: number;

  iniciarSesion: (
    email: string,
    password: string
  ) => Promise<UsuarioSesion>;

  registrarUsuario: (
    nombre: string,
    email: string,
    password: string
  ) => Promise<UsuarioSesion>;

  cerrarSesion: () => void;

  agregarAlCarrito: (producto: ProductoTienda) => void;

  cambiarCantidad: (
    productoId: string,
    cambio: number
  ) => void;

  eliminarDelCarrito: (productoId: string) => void;

  limpiarCarrito: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children
}: {
  children: ReactNode;
}) {

  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [token, setToken] = useState("");

  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);

  // RECUPERAR SESIÓN DEL NAVEGADOR
  useEffect(() => {

    const tokenGuardado = sessionStorage.getItem("token");
    const usuarioGuardado = sessionStorage.getItem("usuario");

    if (tokenGuardado && usuarioGuardado) {

      try {
        const datos: UsuarioSesion = JSON.parse(usuarioGuardado);

        if (datos.activo && datos.rol === "cliente") {
          setToken(tokenGuardado);
          setUsuario(datos);
        } else {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("usuario");
        }

      } catch {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("usuario");
      }
    }

  }, []);

  // INICIAR SESIÓN
  async function iniciarSesion(
    email: string,
    password: string
  ): Promise<UsuarioSesion> {

    const respuesta = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password
      })
    });

    const datos = await respuesta.json() as DatosAutenticacion;

    if (!respuesta.ok) {
      throw new Error(datos.mensaje || "No se pudo iniciar sesión.");
    }

    if (!datos.usuario || datos.usuario.rol !== "cliente") {
      throw new Error(
        "Esta plataforma está destinada a cuentas de clientes."
      );
    }

    if (!datos.usuario.activo) {
      throw new Error("La cuenta se encuentra desactivada.");
    }

    sessionStorage.setItem("token", datos.token);

    sessionStorage.setItem(
      "usuario",
      JSON.stringify(datos.usuario)
    );

    setToken(datos.token);
    setUsuario(datos.usuario);

    return datos.usuario;
  }

  // REGISTRAR CLIENTE E INICIAR SESIÓN
  async function registrarUsuario(
    nombre: string,
    email: string,
    password: string
  ): Promise<UsuarioSesion> {

    const respuesta = await fetch(`${API_BASE}/api/auth/registro`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nombre,
        email,
        password
      })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        datos.mensaje || "No se pudo registrar la cuenta."
      );
    }

    return await iniciarSesion(email, password);
  }

  // CERRAR SESIÓN
  function cerrarSesion(): void {

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");

    setToken("");
    setUsuario(null);
    setCarrito([]);
  }

  // AGREGAR PRODUCTO
  function agregarAlCarrito(producto: ProductoTienda): void {

    if (producto.stock <= 0) return;

    setCarrito((actual) => {

      const existente = actual.find(
        item => item.producto._id === producto._id
      );

      if (existente) {

        if (existente.cantidad >= producto.stock) {
          return actual;
        }

        return actual.map(item =>
          item.producto._id === producto._id
            ? {
                ...item,
                cantidad: item.cantidad + 1
              }
            : item
        );
      }

      return [
        ...actual,
        {
          producto,
          cantidad: 1
        }
      ];
    });
  }

  // MODIFICAR CANTIDAD
  function cambiarCantidad(
    productoId: string,
    cambio: number
  ): void {

    setCarrito(actual =>
      actual
        .map(item => {

          if (item.producto._id !== productoId) {
            return item;
          }

          return {
            ...item,
            cantidad: Math.min(
              item.cantidad + cambio,
              item.producto.stock
            )
          };
        })
        .filter(item => item.cantidad > 0)
    );
  }

  // ELIMINAR PRODUCTO
  function eliminarDelCarrito(productoId: string): void {

    setCarrito(actual =>
      actual.filter(
        item => item.producto._id !== productoId
      )
    );
  }

  // VACIAR CARRITO
  function limpiarCarrito(): void {
    setCarrito([]);
  }

  // CANTIDADES Y TOTALES
  const cantidadCarrito = useMemo(
    () => carrito.reduce(
      (total, item) => total + item.cantidad,
      0
    ),
    [carrito]
  );

  const totalCarrito = useMemo(
    () => carrito.reduce(
      (total, item) =>
        total + item.producto.precio * item.cantidad,
      0
    ),
    [carrito]
  );

  const valorContexto = useMemo<StoreContextValue>(() => ({
    usuario,
    token,
    carrito,
    cantidadCarrito,
    totalCarrito,
    iniciarSesion,
    registrarUsuario,
    cerrarSesion,
    agregarAlCarrito,
    cambiarCantidad,
    eliminarDelCarrito,
    limpiarCarrito
  }), [
    usuario,
    token,
    carrito,
    cantidadCarrito,
    totalCarrito
  ]);

  return (
    <StoreContext.Provider value={valorContexto}>
      {children}
    </StoreContext.Provider>
  );
}

// HOOK PARA UTILIZAR EL CONTEXTO
export function useStore(): StoreContextValue {

  const contexto = useContext(StoreContext);

  if (!contexto) {
    throw new Error(
      "useStore debe utilizarse dentro de StoreProvider."
    );
  }

  return contexto;
}
