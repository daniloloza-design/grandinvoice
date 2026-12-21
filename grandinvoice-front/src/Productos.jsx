import { useState, useEffect } from 'react';
import { IconPlus, IconEdit, IconTrash, IconPackage } from './Iconos';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  // Estados para el Modal y Formularios
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEnEdicion, setProductoEnEdicion] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState({ codigo: '', nombre: '', precio: '' });
  const [stock, setStock] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargarProductos = async () => {
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/productos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        setProductos(data.data || []);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const abrirModalNuevo = () => {
    setProductoEnEdicion(null);
    setNuevoProducto({ codigo: '', nombre: '', precio: '' });
    setStock('');
    setModalAbierto(true);
  };

  const abrirModalEditar = (producto) => {
    setProductoEnEdicion(producto.id);
    setNuevoProducto({
      codigo: producto.codigo || '',
      nombre: producto.nombre || '',
      precio: producto.precio ?? ''
    });
    setStock((producto.stock ?? 0).toString());
    setModalAbierto(true);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        codigo: nuevoProducto.codigo.trim(),
        nombre: nuevoProducto.nombre.trim(),
        precio: parseFloat(nuevoProducto.precio) || 0,
        stock: parseInt(stock, 10) || 0
      };

      const url = productoEnEdicion
        ? `http://localhost:5000/api/productos/${productoEnEdicion}`
        : 'http://localhost:5000/api/productos';

      const metodo = productoEnEdicion ? 'PUT' : 'POST';

      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        setModalAbierto(false);
        cargarProductos();
      } else {
        alert('Error: ' + (data.message || 'No se pudo guardar el ítem'));
      }
    } catch {
      alert('Error de conexión al guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarProducto = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar permanentemente "${nombre}" del catálogo?`)) return;
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (respuesta.ok) {
        setProductos(productos.filter((p) => p.id !== id));
      }
    } catch {
      alert('Error al eliminar.');
    }
  };

  const productosFiltrados = productos.filter((p) => {
    const termino = busqueda.toLowerCase().trim();
    if (!termino) return true;
    return (
      String(p.nombre || '').toLowerCase().includes(termino) ||
      String(p.codigo || '').toLowerCase().includes(termino)
    );
  });

  const labelStyle = {
    display: 'block',
    marginBottom: '0.35rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)'
  };

  const inputStyle = {
    width: '100%',
    padding: '0.72rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface-alt)',
    color: 'var(--text-main)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.94rem',
    outline: 'none'
  };

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      {/* CABECERA LIMPIA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1
            style={{
              margin: '0 0 0.3rem 0',
              fontFamily: 'var(--font-display)',
              fontSize: '1.85rem',
              letterSpacing: '-0.02em',
              color: 'var(--text-main)'
            }}
          >
            Catálogo e Inventario
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            {productos.length} {productos.length === 1 ? 'ítem registrado' : 'ítems registrados'} disponibles para facturación
          </p>
        </div>

        <button
          onClick={abrirModalNuevo}
          className="gi-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <IconPlus size={17} />
          <span>Nuevo Ítem</span>
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA RÁPIDA */}
      {productos.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder="Filtrar por código o nombre de producto / servicio..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '420px',
              padding: '0.68rem 0.95rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      {cargando ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Cargando catálogo...
        </div>
      ) : productos.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-card)',
            border: '2px dashed var(--border-strong)'
          }}
        >
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 0.5rem 0' }}>
            Catálogo vacío
          </h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 1.25rem 0' }}>
            Agrega tu primer producto, repuesto o servicio para cargarlo rápido en tus documentos.
          </p>
          <button
            onClick={abrirModalNuevo}
            className="gi-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <IconPlus size={17} />
            <span>Agregar Primer Ítem</span>
          </button>
        </div>
      ) : productosFiltrados.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '2.5rem',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-muted)'
          }}
        >
          No hay coincidencias para "{busqueda}".
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {productosFiltrados.map((producto) => {
            const cantStock = Number(producto.stock) || 0;
            const stockBajo = cantStock <= 5;

            return (
              <div
                key={producto.id}
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-card)',
                  padding: '1.35rem',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-tactile)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.18s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div>
                  {/* ETIQUETA SKU Y INDICADOR DE STOCK */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
                    <span
                      style={{
                        background: 'var(--bg-surface-alt)',
                        color: 'var(--secondary)',
                        border: '1px solid var(--border-strong)',
                        padding: '0.24rem 0.6rem',
                        borderRadius: '6px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}
                    >
                      {producto.codigo || 'SIN-SKU'}
                    </span>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        background: stockBajo ? '#fef3c7' : 'var(--bg-surface-alt)',
                        color: stockBajo ? '#92400e' : 'var(--text-muted)',
                        border: stockBajo ? '1px solid #fde68a' : '1px solid var(--border-color)',
                        padding: '0.24rem 0.6rem',
                        borderRadius: '6px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.74rem',
                        fontWeight: 700
                      }}
                    >
                      <IconPackage size={13} />
                      <span>Stock: {cantStock}</span>
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: 'var(--text-main)',
                      fontSize: '1.15rem',
                      margin: '0 0 0.5rem 0',
                      lineHeight: 1.3
                    }}
                  >
                    {producto.nombre}
                  </h3>

                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent)',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      marginBottom: '1.25rem'
                    }}
                  >
                    ${Number(producto.precio || 0).toFixed(2)}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <button
                    onClick={() => abrirModalEditar(producto)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      background: 'var(--bg-surface-alt)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-strong)',
                      padding: '0.6rem',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      cursor: 'pointer'
                    }}
                  >
                    <IconEdit size={15} />
                    <span>Editar</span>
                  </button>

                  <button
                    onClick={() => eliminarProducto(producto.id, producto.nombre)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      background: 'transparent',
                      color: '#b91c1c',
                      border: '1px solid #fca5a5',
                      padding: '0.6rem',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      cursor: 'pointer'
                    }}
                  >
                    <IconTrash size={15} />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE CREACIÓN / EDICIÓN */}
      {modalAbierto && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 22, 20, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
        >
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              borderTop: '4px solid var(--accent)',
              padding: '1.75rem',
              borderRadius: 'var(--radius-card)',
              width: '100%',
              maxWidth: '430px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)'
            }}
          >
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: '1.25rem' }}>
              {productoEnEdicion ? 'Editar Ítem del Catálogo' : 'Nuevo Producto / Servicio'}
            </h3>

            <form onSubmit={guardarProducto} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Código / SKU</label>
                <input
                  type="text"
                  placeholder="Ej. SRV-01 o REP-402"
                  value={nuevoProducto.codigo}
                  onChange={(e) => setNuevoProducto({ ...nuevoProducto, codigo: e.target.value })}
                  required
                  style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Nombre del Ítem o Servicio</label>
                <input
                  type="text"
                  placeholder="Ej. Cambio de aceite sintético"
                  value={nuevoProducto.nombre}
                  onChange={(e) => setNuevoProducto({ ...nuevoProducto, nombre: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Precio ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={nuevoProducto.precio}
                    onChange={(e) => setNuevoProducto({ ...nuevoProducto, precio: e.target.value })}
                    required
                    style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Stock Disponible</label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="0"
                    style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" disabled={guardando} className="gi-btn-primary" style={{ flex: 1 }}>
                  {guardando ? 'Guardando...' : productoEnEdicion ? 'Actualizar' : 'Guardar Ítem'}
                </button>
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  style={{
                    flex: 1,
                    background: 'var(--bg-surface-alt)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}