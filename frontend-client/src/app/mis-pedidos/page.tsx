
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useStore } from "../StoreContext";
import "./mis-pedidos.css";

interface ProductoPedido {
  nombreProducto: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

interface Pedido {
  _id: string;
  productos: ProductoPedido[];
  total: number;
  direccionEnvio: string;
  telefonoContacto: string;
  estado: string;
  createdAt: string;
}

interface RespuestaPedidos {
  total: number;
  pedidos: Pedido[];
}

const API_BASE = "https://tecnomarket-api-r45h.onrender.com";

function formatoDinero(valor: number): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN"
  }).format(valor);
}

function formatoFecha(fecha: string): string {
  const fechaValida = new Date(fecha);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(fechaValida);
}

function claseEstado(estado: string): string {
  switch (estado) {
    case "pendiente":
      return "estado-pendiente";
    case "procesando":
      return "estado-procesando";
    case "enviado":
      return "estado-enviado";
    case "entregado":
      return "estado-entregado";
    case "cancelado":
      return "estado-cancelado";
    default:
      return "estado-pendiente";
  }
}

export default function MisPedidosPage() {

  // SESIÓN GLOBAL MEDIANTE CONTEXT API
  const { usuario, token, cerrarSesion } = useStore();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // CONSULTAR PEDIDOS CUANDO EXISTA UNA SESIÓN
  useEffect(() => {

    let componenteActivo = true;

    async function cargarPedidos() {

      if (!token || !usuario) {
        setPedidos([]);
        setCargando(false);
        return;
      }

      setCargando(true);
      setError("");

      try {

        const respuesta = await fetch(
          `${API_BASE}/api/pedidos/mis-pedidos`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            },
            cache: "no-store"
          }
        );

        const datos: RespuestaPedidos & { mensaje?: string } =
          await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || "No se pudieron consultar tus pedidos."
          );
        }

        if (componenteActivo) {
          setPedidos(datos.pedidos || []);
        }

      } catch (error) {

        if (componenteActivo) {
          setError(
            error instanceof Error
              ? error.message
              : "Ocurrió un error al consultar tus pedidos."
          );
        }

      } finally {

        if (componenteActivo) {
          setCargando(false);
        }
      }
    }

    void cargarPedidos();

    return () => {
      componenteActivo = false;
    };

  }, [token, usuario]);

  // ACTUALIZAR HISTORIAL
  async function actualizarPedidos() {

    if (!token || !usuario) return;

    setCargando(true);
    setError("");

    try {

      const respuesta = await fetch(
        `${API_BASE}/api/pedidos/mis-pedidos`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const datos: RespuestaPedidos & { mensaje?: string } =
        await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudo actualizar el historial."
        );
      }

      setPedidos(datos.pedidos || []);

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Error al actualizar los pedidos."
      );

    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="orders-page">

      {/* ENCABEZADO */}
      <header className="orders-header">

        <Link href="/" className="orders-brand">
          <span className="orders-logo">TM</span>

          <span>
            Tecno<span>Market</span>
          </span>
        </Link>

        <div className="orders-header-actions">

          {usuario && (
            <>
              <span className="orders-user">
                Hola, {usuario.nombre}
              </span>

              <button
                className="orders-logout"
                onClick={cerrarSesion}
              >
                Cerrar sesión
              </button>
            </>
          )}

          <Link href="/" className="back-store">
            ← Volver a la tienda
          </Link>

        </div>

      </header>


      {/* CONTENIDO */}
      <section className="orders-content">

        <div className="orders-intro">

          <span className="orders-kicker">
            MI CUENTA
          </span>

          <h1>Mis pedidos</h1>

          <p>
            Consulta tus compras y realiza el seguimiento de
            tus pedidos en TecnoMarket.
          </p>

        </div>


        {/* SIN SESIÓN */}
        {!usuario && !cargando && (
          <div className="orders-empty">

            <span>🔐</span>

            <h2>Inicia sesión para continuar</h2>

            <p>
              Necesitas acceder a tu cuenta para consultar
              tu historial de compras.
            </p>

            <Link href="/" className="orders-primary-button">
              Ir a la tienda e iniciar sesión
            </Link>

          </div>
        )}


        {/* CARGANDO */}
        {cargando && (
          <div className="orders-empty">
            <span className="orders-spinner"></span>
            <p>Consultando tus pedidos...</p>
          </div>
        )}


        {/* ERROR */}
        {!cargando && usuario && error && (
          <div className="orders-error">

            <p>{error}</p>

            <button onClick={() => void actualizarPedidos()}>
              Intentar nuevamente
            </button>

          </div>
        )}


        {/* HISTORIAL */}
        {!cargando && usuario && !error && (

          <>

            <div className="orders-summary">

              <div>
                <strong>{pedidos.length}</strong>
                <span>Pedidos registrados</span>
              </div>

              <button
                className="orders-refresh"
                onClick={() => void actualizarPedidos()}
              >
                ↻ Actualizar
              </button>

            </div>


            {pedidos.length === 0 ? (

              <div className="orders-empty">

                <span>🛍️</span>

                <h2>Aún no tienes pedidos</h2>

                <p>
                  Cuando realices una compra, aparecerá aquí
                  con toda su información.
                </p>

                <Link
                  href="/#catalogo"
                  className="orders-primary-button"
                >
                  Explorar productos
                </Link>

              </div>

            ) : (

              <div className="orders-list">

                {pedidos.map(pedido => (

                  <article
                    className="order-card"
                    key={pedido._id}
                  >

                    <div className="order-card-header">

                      <div>

                        <span className="order-reference">
                          PEDIDO #{pedido._id.slice(-6).toUpperCase()}
                        </span>

                        <p className="order-date">
                          {formatoFecha(pedido.createdAt)}
                        </p>

                      </div>

                      <span
                        className={`order-status ${claseEstado(pedido.estado)}`}
                      >
                        {pedido.estado}
                      </span>

                    </div>


                    {/* PRODUCTOS DEL PEDIDO */}
                    <div className="order-products">

                      {pedido.productos.map((producto, index) => (

                        <div
                          className="order-product"
                          key={`${pedido._id}-${index}`}
                        >

                          <div className="order-product-icon">
                            📦
                          </div>

                          <div className="order-product-info">

                            <strong>
                              {producto.nombreProducto}
                            </strong>

                            <span>
                              {producto.cantidad} unidad(es) ×
                              {" "}
                              {formatoDinero(producto.precio)}
                            </span>

                          </div>

                          <strong>
                            {formatoDinero(producto.subtotal)}
                          </strong>

                        </div>

                      ))}

                    </div>


                    {/* ENVÍO */}
                    <div className="order-delivery">

                      <span>Dirección de entrega</span>
                      <strong>{pedido.direccionEnvio}</strong>

                      <span>Teléfono de contacto</span>
                      <strong>{pedido.telefonoContacto}</strong>

                    </div>


                    {/* TOTAL */}
                    <div className="order-total">

                      <span>Total de compra</span>

                      <strong>
                        {formatoDinero(pedido.total)}
                      </strong>

                    </div>

                  </article>

                ))}

              </div>

            )}

          </>

        )}

      </section>


      <footer className="orders-footer">
        TecnoMarket © 2026 · Gracias por confiar en nosotros.
      </footer>

    </main>
  );
}
