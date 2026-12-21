import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconCheck, IconPlus } from './Iconos';

const sProps = (size = 15) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { flexShrink: 0 }
});

const IconEye = () => (
  <svg {...sProps(15)}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconRepeat = () => (
  <svg {...sProps(15)}>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </svg>
);

const IconRotateCcw = () => (
  <svg {...sProps(15)}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const IconSearch = () => (
  <svg {...sProps(15)}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const ETIQUETAS_TIPO = {
  factura: 'Factura',
  cotizacion: 'Cotización',
  recibo: 'Recibo',
  guia_entrega: 'Guía Entrega',
  nota_credito: 'Nota Crédito'
};

export default function HistorialFacturas() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('TODAS');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    cargarFacturas();
  }, []);

  const cargarFacturas = async () => {
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/facturas', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await respuesta.json();

      if (respuesta.ok && data.status === 'success') {
        setFacturas(data.data || []);
      }
    } catch (error) {
      console.error('Error cargando el historial:', error);
    } finally {
      setCargando(false);
    }
  };

  const alternarEstado = async (id, estadoActual) => {
    const esPagada = (estadoActual || '').toLowerCase() === 'pagada';
    const nuevoEstado = esPagada ? 'pendiente' : 'pagada';
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/facturas/${id}/estado`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        cargarFacturas();
      } else {
        alert('Error al actualizar estado: ' + (data.message || 'Intenta de nuevo'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Problema de conexión con el servidor.');
    }
  };

  const convertirAFactura = async (id) => {
    if (!window.confirm('¿Deseas convertir esta cotización en una Factura oficialmente?')) return;

    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/facturas/${id}/convertir-factura`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        alert(`Cotización convertida a Factura con el número: ${data.nuevoNumero}`);
        cargarFacturas();
      } else {
        alert('Error: ' + (data.message || 'No se pudo convertir'));
      }
    } catch (error) {
      console.error('Error al convertir cotización:', error);
      alert('Error de conexión con el servidor.');
    }
  };

  const obtenerTipoDoc = (f) => (f.tipo_documento || 'factura').toLowerCase();

  const facturasFiltradas = facturas.filter((f) => {
    const tipoReal = obtenerTipoDoc(f);
    if (filtroTipo !== 'todos' && tipoReal !== filtroTipo.toLowerCase()) {
      return false;
    }

    const est = (f.estado || '').toLowerCase();
    if (filtroEstado === 'PENDIENTE' && est !== 'pendiente') return false;
    if (filtroEstado === 'PAGADA' && est !== 'pagada') return false;

    const q = busqueda.toLowerCase().trim();
    if (q) {
      const folio = String(f.numero_factura || '').toLowerCase();
      const cliente = String(f.cliente_nombre || '').toLowerCase();
      if (!folio.includes(q) && !cliente.includes(q)) return false;
    }

    return true;
  });

  const contarPorTipo = (tipo) => {
    if (tipo === 'todos') return facturas.length;
    return facturas.filter((f) => obtenerTipoDoc(f) === tipo.toLowerCase()).length;
  };

  const facturasSegunTipo = facturas.filter((f) => {
    if (filtroTipo === 'todos') return true;
    return obtenerTipoDoc(f) === filtroTipo.toLowerCase();
  });

  const numPendientes = facturasSegunTipo.filter((f) => (f.estado || '').toLowerCase() === 'pendiente').length;
  const numPagadas = facturasSegunTipo.filter((f) => (f.estado || '').toLowerCase() === 'pagada').length;

  const totalCobrado = facturas
    .filter((f) => (f.estado || '').toLowerCase() === 'pagada')
    .reduce((acc, f) => acc + parseFloat(f.monto || f.total || 0), 0);

  const totalPendiente = facturas
    .filter((f) => (f.estado || '').toLowerCase() === 'pendiente')
    .reduce((acc, f) => acc + parseFloat(f.monto || f.total || 0), 0);

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      {/* CABECERA */}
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
            Historial y Finanzas
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem' }}>
            Control multidocumento, cobros y estado de cuenta
          </p>
        </div>

        <button
          onClick={() => navigate('/facturas/nueva')}
          className="gi-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <IconPlus size={17} />
          <span>Emitir Documento</span>
        </button>
      </div>

      {/* TARJETAS DE RESUMEN FINANCIERO */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.15rem',
          marginBottom: '1.65rem'
        }}
      >
        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.35rem 1.5rem',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-color)',
            borderLeft: '4px solid var(--secondary)',
            boxShadow: 'var(--shadow-tactile)'
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--secondary)',
              marginBottom: '0.4rem'
            }}
          >
            Total Cobrado
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1.9rem',
              fontWeight: 700,
              color: 'var(--text-main)'
            }}
          >
            ${totalCobrado.toFixed(2)}
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.35rem 1.5rem',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-color)',
            borderLeft: '4px solid var(--accent)',
            boxShadow: 'var(--shadow-tactile)'
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--accent)',
              marginBottom: '0.4rem'
            }}
          >
            Cuentas por Cobrar
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1.9rem',
              fontWeight: 700,
              color: 'var(--text-main)'
            }}
          >
            ${totalPendiente.toFixed(2)}
          </div>
        </div>
      </div>

      {/* SECTOR 1: PESTAÑAS DE TIPO DE DOCUMENTO CON CONTADORES */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.15rem' }}>
        {[
          { id: 'todos', label: 'Todos' },
          { id: 'factura', label: 'Facturas' },
          { id: 'cotizacion', label: 'Cotizaciones' },
          { id: 'recibo', label: 'Recibos' },
          { id: 'guia_entrega', label: 'Guías de Entrega' },
          { id: 'nota_credito', label: 'Notas de Crédito' }
        ].map((doc) => {
          const totalDocs = contarPorTipo(doc.id);
          const activo = filtroTipo === doc.id;

          return (
            <button
              key={doc.id}
              onClick={() => setFiltroTipo(doc.id)}
              style={{
                padding: '0.48rem 0.9rem',
                borderRadius: '999px',
                border: activo ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
                background: activo ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: activo ? 'var(--accent)' : 'var(--text-muted)',
                fontFamily: 'var(--font-body)',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.83rem',
                transition: 'all 0.16s ease'
              }}
            >
              {doc.label} ({totalDocs})
            </button>
          );
        })}
      </div>

      {/* SECTOR 2: ESTADO Y BÚSQUEDA RÁPIDA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.15rem'
        }}
      >
        <div className="gi-switcher">
          <button
            type="button"
            onClick={() => setFiltroEstado('TODAS')}
            className={`gi-switch-pill ${filtroEstado === 'TODAS' ? 'active' : ''}`}
          >
            Todas ({facturasSegunTipo.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('PENDIENTE')}
            className={`gi-switch-pill ${filtroEstado === 'PENDIENTE' ? 'active' : ''}`}
          >
            Pendientes ({numPendientes})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('PAGADA')}
            className={`gi-switch-pill ${filtroEstado === 'PAGADA' ? 'active' : ''}`}
          >
            Pagadas ({numPagadas})
          </button>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', minWidth: '250px', flex: '0 1 320px' }}>
          <span style={{ position: 'absolute', left: '0.8rem', color: 'var(--text-muted)', display: 'flex' }}>
            <IconSearch />
          </span>
          <input
            type="text"
            placeholder="Buscar por folio o cliente..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{
              width: '100%',
              padding: '0.58rem 0.85rem 0.58rem 2.35rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.86rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* TABLA RESPONSIVA DE DOCUMENTOS */}
      <div
        style={{
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-tactile)',
          border: '1px solid var(--border-color)',
          overflowX: 'auto'
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
          <thead
            style={{
              background: 'var(--bg-rail)',
              color: 'var(--text-rail)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.73rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            <tr>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'left' }}>Tipo</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'left' }}>Folio</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'left' }}>Fecha</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'left' }}>Cliente</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>Monto</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>Estado</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Cargando historial de documentos...
                </td>
              </tr>
            ) : facturasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  No hay documentos registrados con los filtros seleccionados.
                </td>
              </tr>
            ) : (
              facturasFiltradas.map((fac) => {
                const esPagada = (fac.estado || '').toLowerCase() === 'pagada';
                const tipoDoc = obtenerTipoDoc(fac);

                return (
                  <tr key={fac.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    {/* TIPO DE DOCUMENTO */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span
                        style={{
                          padding: '0.25rem 0.55rem',
                          borderRadius: '6px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background: tipoDoc === 'cotizacion' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          color: tipoDoc === 'cotizacion' ? 'var(--accent)' : 'var(--secondary)',
                          border: '1px solid var(--border-strong)',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {ETIQUETAS_TIPO[tipoDoc] || tipoDoc.replace('_', ' ')}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-main)' }}>
                      {fac.numero_factura}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {new Date(fac.fecha_emision || fac.fecha_creacion).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      {fac.cliente_nombre || `Cliente #${fac.cliente_id}`}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-main)' }}>
                      ${parseFloat(fac.monto || fac.total || 0).toFixed(2)}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                      <span
                        style={{
                          background: esPagada ? '#dcfce7' : '#fef3c7',
                          color: esPagada ? '#166534' : '#92400e',
                          border: esPagada ? '1px solid #bbf7d0' : '1px solid #fde68a',
                          padding: '0.25rem 0.65rem',
                          borderRadius: '6px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}
                      >
                        {esPagada ? 'Pagada' : 'Pendiente'}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.45rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => navigate(`/factura/${fac.id}`)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            background: 'var(--bg-surface-alt)',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-strong)',
                            padding: '0.45rem 0.75rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: '0.8rem'
                          }}
                        >
                          <IconEye />
                          <span>Ver</span>
                        </button>

                        {tipoDoc === 'cotizacion' && (
                          <button
                            onClick={() => convertirAFactura(fac.id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              background: 'var(--accent)',
                              color: '#fff',
                              border: 'none',
                              padding: '0.45rem 0.75rem',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.8rem'
                            }}
                          >
                            <IconRepeat />
                            <span>A Factura</span>
                          </button>
                        )}

                        <button
                          onClick={() => alternarEstado(fac.id, fac.estado)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            background: esPagada ? 'transparent' : 'var(--secondary)',
                            color: esPagada ? 'var(--text-muted)' : '#fff',
                            border: esPagada ? '1px solid var(--border-strong)' : 'none',
                            padding: '0.45rem 0.75rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: '0.8rem'
                          }}
                        >
                          {esPagada ? <IconRotateCcw /> : <IconCheck size={14} />}
                          <span>{esPagada ? 'Reabrir' : 'Cobrar'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}