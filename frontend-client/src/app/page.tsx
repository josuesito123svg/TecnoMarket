
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  useStore,
  ProductoTienda
} from "./StoreContext";

const API_BASE = "https://tecnomarket-api-r45h.onrender.com";

type ModoCuenta = "login" | "registro";

interface RespuestaProductos {
  total: number;
  productos: ProductoTienda[];
}

function formatoDinero(valor: number): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN"
  }).format(valor);
}

function iconoCategoria(categoria: string): string {
  const valor = categoria.toLowerCase();

  if (valor.includes("laptop") || valor.includes("comput")) return "💻";
  if (valor.includes("mouse")) return "🖱️";
  if (valor.includes("teclado")) return "⌨️";
  if (valor.includes("audio")) return "🎧";
  if (valor.includes("celular")) return "📱";

  return "📦";
}

export default function Home() {

  const {
    usuario,
    token,
    carrito,
    cantidadCarrito,
    totalCarrito,
    iniciarSesion,
    registrarUsuario,
    cerrarSesion: cerrarSesionContexto,
    agregarAlCarrito,
    cambiarCantidad,
    eliminarDelCarrito,
    limpiarCarrito
  } = useStore();

  // CATÁLOGO
  const [productos, setProductos] = useState<ProductoTienda[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState("Todas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // CUENTA
  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const [modoCuenta, setModoCuenta] = useState<ModoCuenta>("login");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [procesandoCuenta, setProcesandoCuenta] = useState(false);
  const [errorCuenta, setErrorCuenta] = useState("");

  // CARRITO Y COMPRA
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [checkoutAbierto, setCheckoutAbierto] = useState(false);
  const [continuarCompra, setContinuarCompra] = useState(false);
  const [direccionEnvio, setDireccionEnvio] = useState("");
  const [telefonoContacto, setTelefonoContacto] = useState("");
  const [procesandoPedido, setProcesandoPedido] = useState(false);
  const [errorPedido, setErrorPedido] = useState("");
  const [mensajeCarrito, setMensajeCarrito] = useState("");

  // CARGAR PRODUCTOS
  useEffect(() => {
    void cargarProductos();
  }, []);

  async function cargarProductos() {
    setCargando(true);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_BASE}/api/productos`,
        { cache: "no-store" }
      );

      if (!respuesta.ok) {
        throw new Error("No se pudo consultar el catálogo.");
      }

      const datos: RespuestaProductos = await respuesta.json();

      setProductos(datos.productos || []);

    } catch (error) {
      console.error("Error al cargar productos:", error);
      setError("No pudimos conectar con la tienda.");
    } finally {
      setCargando(false);
    }
  }

  // CATEGORÍAS
  const categorias = useMemo(() => [
    "Todas",
    ...Array.from(
      new Set(productos.map(producto => producto.categoria))
    ).sort()
  ], [productos]);

  // FILTROS
  const productosFiltrados = useMemo(() => {
    return productos.filter(producto => {

      const coincideBusqueda =
        producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        producto.descripcion.toLowerCase().includes(busqueda.toLowerCase());

      const coincideCategoria =
        categoriaSeleccionada === "Todas" ||
        producto.categoria === categoriaSeleccionada;

      return producto.activo &&
        coincideBusqueda &&
        coincideCategoria;

    });
  }, [productos, busqueda, categoriaSeleccionada]);

  // CUENTA
  function abrirCuenta(modo: ModoCuenta = "login") {
    setModoCuenta(modo);
    setErrorCuenta("");
    setCuentaAbierta(true);
  }

  async function procesarCuenta(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorCuenta("");

    if (modoCuenta === "registro" && !nombre.trim()) {
      setErrorCuenta("Ingresa tu nombre completo.");
      return;
    }

    if (!email.trim() || !password) {
      setErrorCuenta("Completa el correo y la contraseña.");
      return;
    }

    if (modoCuenta === "registro" && password.length < 8) {
      setErrorCuenta("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setProcesandoCuenta(true);

    try {
      let usuarioAutenticado;

      if (modoCuenta === "registro") {
        usuarioAutenticado = await registrarUsuario(
          nombre.trim(),
          email.trim().toLowerCase(),
          password
        );
      } else {
        usuarioAutenticado = await iniciarSesion(
          email.trim().toLowerCase(),
          password
        );
      }

      setCuentaAbierta(false);
      setPassword("");

      setMensajeCarrito(
        `¡Bienvenido a TecnoMarket, ${usuarioAutenticado.nombre}!`
      );

      if (continuarCompra) {
        setCarritoAbierto(true);
        setCheckoutAbierto(true);
        setContinuarCompra(false);
      }

    } catch (error) {
      setErrorCuenta(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al procesar tu cuenta."
      );
    } finally {
      setProcesandoCuenta(false);
    }
  }

  function cerrarSesion() {
    cerrarSesionContexto();

    setCheckoutAbierto(false);
    setContinuarCompra(false);
    setDireccionEnvio("");
    setTelefonoContacto("");

    setMensajeCarrito("Has cerrado tu sesión.");
  }

  // CARRITO
  function iniciarCompra() {
    if (carrito.length === 0) return;

    if (!usuario || !token) {
      setContinuarCompra(true);
      setCarritoAbierto(false);
      abrirCuenta("login");
      return;
    }

    setErrorPedido("");
    setCheckoutAbierto(true);
  }

  // CONFIRMAR PEDIDO
  async function confirmarPedido(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorPedido("");

    if (!usuario || !token) {
      setErrorPedido("Debes iniciar sesión para comprar.");
      return;
    }

    if (!direccionEnvio.trim() || !telefonoContacto.trim()) {
      setErrorPedido("Completa la dirección y el teléfono.");
      return;
    }

    if (carrito.length === 0) {
      setErrorPedido("Tu carrito está vacío.");
      return;
    }

    setProcesandoPedido(true);

    try {
      const payload = {
        productos: carrito.map(item => ({
          productoId: item.producto._id,
          cantidad: item.cantidad
        })),
        direccionEnvio: direccionEnvio.trim(),
        telefonoContacto: telefonoContacto.trim()
      };

      const respuesta = await fetch(
        `${API_BASE}/api/pedidos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error ||
          datos.mensaje ||
          "No se pudo registrar el pedido."
        );
      }

      limpiarCarrito();

      setCheckoutAbierto(false);
      setCarritoAbierto(false);
      setDireccionEnvio("");
      setTelefonoContacto("");

      setMensajeCarrito(
        "¡Compra confirmada! Pedido registrado correctamente."
      );

      await cargarProductos();

    } catch (error) {
      setErrorPedido(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar el pedido."
      );
    } finally {
      setProcesandoPedido(false);
    }
  }

  return (
    <main>

      <div className="top-announcement">
        Tecnología, calidad y buenos precios en un solo lugar.
      </div>

      <header className="store-header">

        <a className="store-brand" href="#">
          <span className="brand-symbol">TM</span>
          <span>
            Tecno<span className="brand-accent">Market</span>
          </span>
        </a>

        <nav className="main-navigation">
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Productos</a>
          <a href="#nosotros">Nosotros</a>
        </nav>

        <div className="customer-actions">

          {usuario ? (
            <div className="customer-session">
              <span>Hola, {usuario.nombre}</span>
              <a href="/mis-pedidos">Mis pedidos</a>
              <button onClick={cerrarSesion}>Salir</button>
            </div>
          ) : (
            <button
              className="account-button"
              onClick={() => abrirCuenta("login")}
            >
              Iniciar sesión
            </button>
          )}

          <button
            className="cart-button"
            onClick={() => setCarritoAbierto(true)}
          >
            🛒 Mi carrito
            <span className="cart-count">{cantidadCarrito}</span>
          </button>

        </div>

      </header>

      <section className="hero-section" id="inicio">

        <div className="hero-content">
          <span className="hero-label">
            TECNOLOGÍA PARA TODOS
          </span>

          <h1>
            Encuentra la tecnología
            <br />
            que mueve tu mundo.
          </h1>

          <p>
            Descubre productos tecnológicos, accesorios y equipos
            para acompañarte en cada momento.
          </p>

          <a href="#catalogo" className="hero-button">
            Explorar catálogo →
          </a>

          <div className="hero-benefits">
            <span>✓ Productos seleccionados</span>
            <span>✓ Atención personalizada</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-circle"></div>
          <div className="hero-product">💻</div>

          <div className="floating-card">
            <span>TECNOLOGÍA</span>
            <strong>Todo lo que necesitas</strong>
          </div>
        </div>

      </section>

      <section className="catalog-section" id="catalogo">

        <div className="section-heading">
          <div>
            <span className="section-kicker">NUESTRO CATÁLOGO</span>
            <h2>Descubre nuestros productos</h2>
            <p>Explora nuestro catálogo y encuentra lo que buscas.</p>
          </div>

          <button
            className="reload-button"
            onClick={() => void cargarProductos()}
            disabled={cargando}
          >
            ↻ Actualizar catálogo
          </button>
        </div>

        <div className="catalog-tools">

          <div className="search-box">
            <span>⌕</span>

            <input
              type="search"
              value={busqueda}
              onChange={event => setBusqueda(event.target.value)}
              placeholder="Buscar productos..."
              aria-label="Buscar productos"
            />
          </div>

          <select
            className="category-select"
            value={categoriaSeleccionada}
            onChange={event =>
              setCategoriaSeleccionada(event.target.value)
            }
            aria-label="Filtrar por categoría"
          >
            {categorias.map(categoria => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>

        </div>

        {cargando && (
          <div className="catalog-message">
            <span className="loading-spinner"></span>
            <p>Cargando productos desde TecnoMarket...</p>
          </div>
        )}

        {!cargando && error && (
          <div className="catalog-message error-message">
            <p>{error}</p>
            <button onClick={() => void cargarProductos()}>
              Intentar nuevamente
            </button>
          </div>
        )}

        {!cargando && !error && (
          <>
            <div className="catalog-summary">
              {productosFiltrados.length} productos encontrados
            </div>

            {productosFiltrados.length > 0 ? (
              <div className="product-grid">

                {productosFiltrados.map(producto => (
                  <article
                    className="store-product-card"
                    key={producto._id}
                  >

                    <div className="product-image">
                      <span className="product-category">
                        {producto.categoria}
                      </span>

                      <span className="product-emoji">
                        {iconoCategoria(producto.categoria)}
                      </span>
                    </div>

                    <div className="store-product-info">

                      <span className="product-category-text">
                        {producto.categoria}
                      </span>

                      <h3>{producto.nombre}</h3>

                      <p className="product-description">
                        {producto.descripcion ||
                          "Producto disponible en TecnoMarket."}
                      </p>

                      <div className="stock-information">
                        {producto.stock > 0
                          ? `${producto.stock} unidades disponibles`
                          : "Agotado"}
                      </div>

                      <div className="product-card-bottom">

                        <strong className="product-price">
                          {formatoDinero(producto.precio)}
                        </strong>

                        <button
                          className="add-cart-button"
                          onClick={() => {
                            agregarAlCarrito(producto);
                            setMensajeCarrito(
                              `${producto.nombre} agregado al carrito.`
                            );
                          }}
                          disabled={producto.stock <= 0}
                        >
                          {producto.stock > 0 ? "Agregar +" : "Agotado"}
                        </button>

                      </div>

                    </div>

                  </article>
                ))}

              </div>
            ) : (
              <div className="catalog-message">
                <p>No encontramos productos con esos criterios.</p>
              </div>
            )}
          </>
        )}

      </section>

      <section className="benefits-section" id="nosotros">

        <article>
          <span>🛍️</span>
          <h3>Catálogo variado</h3>
          <p>Encuentra productos tecnológicos y accesorios.</p>
        </article>

        <article>
          <span>📦</span>
          <h3>Stock disponible</h3>
          <p>Consulta la disponibilidad de nuestros productos.</p>
        </article>

        <article>
          <span>💬</span>
          <h3>Atención al cliente</h3>
          <p>Estamos para ayudarte con tus consultas.</p>
        </article>

      </section>

      <footer className="store-footer">

        <a className="store-brand footer-brand" href="#inicio">
          <span className="brand-symbol">TM</span>
          <span>
            Tecno<span className="brand-accent">Market</span>
          </span>
        </a>

        <p>© 2026 TecnoMarket. Todos los derechos reservados.</p>
        <span>Tu tecnología, más cerca.</span>

      </footer>

      {mensajeCarrito && (
        <div className="cart-toast">
          <span>✓</span>
          {mensajeCarrito}

          <button
            onClick={() => setMensajeCarrito("")}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}

      {/* MODAL DE CUENTA */}
      {cuentaAbierta && (
        <div
          className="account-backdrop"
          onClick={() => setCuentaAbierta(false)}
        >

          <section
            className="account-modal"
            onClick={event => event.stopPropagation()}
          >

            <button
              className="account-close"
              onClick={() => setCuentaAbierta(false)}
            >
              ×
            </button>

            <div className="account-logo">TM</div>

            <h2>
              {modoCuenta === "registro"
                ? "Crear mi cuenta"
                : "Bienvenido a TecnoMarket"}
            </h2>

            <p className="account-description">
              {modoCuenta === "registro"
                ? "Regístrate para realizar tus compras."
                : "Ingresa para continuar con tu compra."}
            </p>

            <form onSubmit={procesarCuenta}>

              {modoCuenta === "registro" && (
                <>
                  <label>Nombre completo</label>

                  <input
                    type="text"
                    value={nombre}
                    onChange={event => setNombre(event.target.value)}
                    placeholder="Tu nombre"
                    required
                  />
                </>
              )}

              <label>Correo electrónico</label>

              <input
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="correo@ejemplo.com"
                required
              />

              <label>Contraseña</label>

              <input
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres para registro"
                required
              />

              {errorCuenta && (
                <div className="account-error">
                  {errorCuenta}
                </div>
              )}

              <button
                type="submit"
                className="account-submit"
                disabled={procesandoCuenta}
              >
                {procesandoCuenta
                  ? "Procesando..."
                  : modoCuenta === "registro"
                    ? "Crear cuenta"
                    : "Iniciar sesión"}
              </button>

            </form>

            <div className="account-switch">

              {modoCuenta === "registro"
                ? "¿Ya tienes una cuenta?"
                : "¿Todavía no tienes una cuenta?"}

              <button
                onClick={() => {
                  setModoCuenta(
                    modoCuenta === "registro" ? "login" : "registro"
                  );
                  setErrorCuenta("");
                }}
              >
                {modoCuenta === "registro"
                  ? "Inicia sesión"
                  : "Regístrate"}
              </button>

            </div>

          </section>

        </div>
      )}

      {/* CARRITO */}
      {carritoAbierto && (
        <div
          className="cart-backdrop"
          onClick={() => setCarritoAbierto(false)}
        >

          <aside
            className="cart-drawer"
            onClick={event => event.stopPropagation()}
          >

            <div className="cart-heading">
              <div>
                <span className="section-kicker">TU COMPRA</span>
                <h2>Mi carrito ({cantidadCarrito})</h2>
              </div>

              <button
                className="close-cart"
                onClick={() => setCarritoAbierto(false)}
              >
                ×
              </button>
            </div>

            {carrito.length === 0 ? (
              <div className="empty-cart">
                <span>🛒</span>
                <h3>Tu carrito está vacío</h3>
                <p>Agrega productos del catálogo para comenzar.</p>

                <button onClick={() => setCarritoAbierto(false)}>
                  Explorar productos
                </button>
              </div>
            ) : (
              <>

                <div className="cart-items">

                  {carrito.map(item => (
                    <article
                      className="cart-item"
                      key={item.producto._id}
                    >

                      <div className="cart-item-icon">
                        {iconoCategoria(item.producto.categoria)}
                      </div>

                      <div className="cart-item-details">

                        <strong>{item.producto.nombre}</strong>

                        <span>
                          {formatoDinero(item.producto.precio)}
                        </span>

                        <div className="quantity-controls">

                          <button
                            onClick={() =>
                              cambiarCantidad(item.producto._id, -1)
                            }
                          >
                            −
                          </button>

                          <span>{item.cantidad}</span>

                          <button
                            onClick={() =>
                              cambiarCantidad(item.producto._id, 1)
                            }
                            disabled={
                              item.cantidad >= item.producto.stock
                            }
                          >
                            +
                          </button>

                        </div>

                      </div>

                      <button
                        className="remove-item"
                        onClick={() =>
                          eliminarDelCarrito(item.producto._id)
                        }
                      >
                        ×
                      </button>

                    </article>
                  ))}

                </div>

                <div className="cart-total">
                  <span>Total de compra</span>
                  <strong>{formatoDinero(totalCarrito)}</strong>
                </div>

                {!checkoutAbierto ? (
                  <button
                    className="checkout-button"
                    onClick={iniciarCompra}
                  >
                    Continuar con la compra
                  </button>
                ) : (
                  <form
                    className="checkout-form"
                    onSubmit={confirmarPedido}
                  >

                    <h3>Datos de envío</h3>

                    <p>
                      Compra como: <strong>{usuario?.nombre}</strong>
                    </p>

                    <label>Dirección de entrega</label>

                    <textarea
                      value={direccionEnvio}
                      onChange={event =>
                        setDireccionEnvio(event.target.value)
                      }
                      placeholder="Ingresa tu dirección completa"
                      required
                    />

                    <label>Teléfono de contacto</label>

                    <input
                      type="tel"
                      value={telefonoContacto}
                      onChange={event =>
                        setTelefonoContacto(event.target.value)
                      }
                      placeholder="Ej. 987654321"
                      required
                    />

                    {errorPedido && (
                      <div className="account-error">
                        {errorPedido}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="checkout-button"
                      disabled={procesandoPedido}
                    >
                      {procesandoPedido
                        ? "Registrando pedido..."
                        : `Confirmar pedido · ${formatoDinero(totalCarrito)}`}
                    </button>

                    <button
                      type="button"
                      className="checkout-back"
                      onClick={() => {
                        setCheckoutAbierto(false);
                        setErrorPedido("");
                      }}
                    >
                      Volver al carrito
                    </button>

                  </form>
                )}

              </>
            )}

          </aside>

        </div>
      )}

    </main>
  );
}
