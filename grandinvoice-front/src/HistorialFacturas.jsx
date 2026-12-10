import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HistorialFacturas() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('TODAS');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const navigate = useNavigate();

  useEffect(() => {
    cargarFacturas();
  }, []);

  const cargarFacturas = async () => {
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/facturas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await respuesta.json();
      
      if (respuesta.ok && data.status === 'success') {
        setFacturas(data.data);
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
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        cargarFacturas();
      } else {
        alert('Error al actualizar estado: ' + data.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Problema de conexión con el servidor.');
    }
  };

  // NUEVA FUNCIÓN: CONVERTIR COTIZACIÓN A FACTURA EN 1 CLIC
  const convertirAFactura = async (id) => {
    if (!window.confirm('¿Deseas convertir esta cotización en una Factura oficialmente?')) return;

    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/facturas/${id}/convertir-factura`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        alert(`¡Éxito! Cotización convertida a Factura con el número: ${data.nuevoNumero}`);
        cargarFacturas();
      } else {
        alert('Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error al convertir cotización:', error);
      alert('Error de conexión con el servidor.');
    }
  };

  // HELPER: NORMALIZA REGISTROS ANTIGUOS
  const obtenerTipoDoc = (f) => (f.tipo_documento || 'factura').toLowerCase();

  // FILTRADO ROBUSTO COMBINADO
  const facturasFiltradas = facturas.filter((f) => {
    const tipoReal = obtenerTipoDoc(f);
    
    if (filtroTipo !== 'todos' && tipoReal !== filtroTipo.toLowerCase()) {
      return false;
    }

    const est = (f.estado || '').toLowerCase();
    if (filtroEstado === 'PENDIENTE' && est !== 'pendiente') return false;
    if (filtroEstado === 'PAGADA' && est !== 'pagada') return false;

    return true;
  });

  // CONTADORES PARA BOTONES Y PESTAÑAS
  const contarPorTipo = (tipo) => {
    if (tipo === 'todos') return facturas.length;
    return facturas.filter(f => obtenerTipoDoc(f) === tipo.toLowerCase()).length;
  };

  const facturasSegunTipo = facturas.filter(f => {
    if (filtroTipo === 'todos') return true;
    return obtenerTipoDoc(f) === filtroTipo.toLowerCase();
  });

  const numPendientes = facturasSegunTipo.filter(f => (f.estado || '').toLowerCase() === 'pendiente').length;
  const numPagadas = facturasSegunTipo.filter(f => (f.estado || '').toLowerCase() === 'pagada').length;

  // CÁLCULOS FINANCIEROS
  const totalCobrado = facturas
    .filter(f => (f.estado || '').toLowerCase() === 'pagada')
    .reduce((acc, f) => acc + parseFloat(f.monto || f.total || 0), 0);

  const totalPendiente = facturas
    .filter(f => (f.estado || '').toLowerCase() === 'pendiente')
    .reduce((acc, f) => acc + parseFloat(f.monto || f.total || 0), 0);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* CABECERA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: '#2c3e50', margin: '0 0 0.5rem 0' }}>Historial y Finanzas</h1>
          <p style={{ color: '#7f8c8d', margin: 0 }}>Control multidocumento, pagos y estado de cuenta</p>
        </div>
        <button onClick={() => navigate('/')} style={{ background: '#95a5a6', color: '#fff', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
          ⬅ Volver al Tablero
        </button>
      </div>

      {/* TARJETAS DE RESUMEN FINANCIERO */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ flex: 1, background: '#e8f8f5', padding: '1.5rem', borderRadius: '12px', borderLeft: '5px solid #27ae60' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#27ae60' }}>Total Cobrado</h3>
          <h2 style={{ margin: 0, fontSize: '2rem', color: '#2c3e50' }}>${totalCobrado.toFixed(2)}</h2>
        </div>
        <div style={{ flex: 1, background: '#fdf2e9', padding: '1.5rem', borderRadius: '12px', borderLeft: '5px solid #e67e22' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#e67e22' }}>Cuentas por Cobrar</h3>
          <h2 style={{ margin: 0, fontSize: '2rem', color: '#2c3e50' }}>${totalPendiente.toFixed(2)}</h2>
        </div>
      </div>

      {/* SECTOR 1: PESTAÑAS DE TIPO DE DOCUMENTO CON CONTADORES */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {[
          { id: 'todos', label: '🌐 Todos' },
          { id: 'factura', label: '📄 Facturas' },
          { id: 'cotizacion', label: '📋 Cotizaciones' },
          { id: 'recibo', label: '🧾 Recibos' },
          { id: 'guia_entrega', label: '🚚 Guías de Entrega' },
          { id: 'nota_credito', label: '💳 Notas de Crédito' }
        ].map(doc => {
          const totalDocs = contarPorTipo(doc.id);
          const activo = filtroTipo === doc.id;

          return (
            <button
              key={doc.id}
              onClick={() => setFiltroTipo(doc.id)}
              style={{
                padding: '8px 14px',
                borderRadius: '20px',
                border: activo ? '2px solid #3498db' : '1px solid #bdc3c7',
                background: activo ? '#ebf5fb' : '#fff',
                color: activo ? '#2980b9' : '#7f8c8d',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              {doc.label} ({totalDocs})
            </button>
          );
        })}
      </div>

      {/* SECTOR 2: PESTAÑAS DE ESTADO (PENDIENTES VS PAGADAS) */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setFiltroEstado('TODAS')}
          style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', background: filtroEstado === 'TODAS' ? '#2c3e50' : '#ecf0f1', color: filtroEstado === 'TODAS' ? '#fff' : '#7f8c8d' }}
        >
          Todas ({facturasSegunTipo.length})
        </button>
        <button
          onClick={() => setFiltroEstado('PENDIENTE')}
          style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', background: filtroEstado === 'PENDIENTE' ? '#e67e22' : '#ecf0f1', color: filtroEstado === 'PENDIENTE' ? '#fff' : '#7f8c8d' }}
        >
          Abiertas / Pendientes ({numPendientes})
        </button>
        <button
          onClick={() => setFiltroEstado('PAGADA')}
          style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', background: filtroEstado === 'PAGADA' ? '#27ae60' : '#ecf0f1', color: filtroEstado === 'PAGADA' ? '#fff' : '#7f8c8d' }}
        >
          Cerradas / Pagadas ({numPagadas})
        </button>
      </div>

      {/* TABLA DE FACTURAS Y DOCUMENTOS */}
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 8px 20px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid #ecf0f1' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#2c3e50', color: '#fff' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Tipo</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>No. Documento</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Fecha</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Cliente</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Monto</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Estado</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Cargando datos... ⏳</td></tr>
            ) : facturasFiltradas.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#7f8c8d' }}>No hay documentos registrados en esta combinación de filtros.</td></tr>
            ) : (
              facturasFiltradas.map((fac) => {
                const esPagada = (fac.estado || '').toLowerCase() === 'pagada';
                const tipoDoc = obtenerTipoDoc(fac);

                return (
                  <tr key={fac.id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                    
                    {/* BADGE TIPO DE DOCUMENTO */}
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        background: tipoDoc === 'cotizacion' ? '#ffeaa7' : 
                                    tipoDoc === 'recibo' ? '#d4efdf' : 
                                    tipoDoc === 'guia_entrega' ? '#e8daef' : 
                                    tipoDoc === 'nota_credito' ? '#fadbd8' : '#d6eaf8',
                        color: tipoDoc === 'cotizacion' ? '#d35400' : 
                               tipoDoc === 'recibo' ? '#1e8449' : 
                               tipoDoc === 'guia_entrega' ? '#7d3c98' : 
                               tipoDoc === 'nota_credito' ? '#78281f' : '#2980b9'
                      }}>
                        {tipoDoc.replace('_', ' ')}
                      </span>
                    </td>

                    <td style={{ padding: '1rem', fontWeight: 'bold', color: '#34495e' }}>{fac.numero_factura}</td>
                    <td style={{ padding: '1rem' }}>{new Date(fac.fecha_emision || fac.fecha_creacion).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem', fontWeight: '500' }}>{fac.cliente_nombre || `Cliente #${fac.cliente_id}`}</td>
                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>${parseFloat(fac.monto || fac.total || 0).toFixed(2)}</td>
                    
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <span style={{ 
                        background: esPagada ? '#2ecc71' : '#f1c40f', 
                        color: esPagada ? '#fff' : '#000', 
                        padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' 
                      }}>
                        {esPagada ? 'Pagada' : 'Pendiente'}
                      </span>
                    </td>

                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button 
                          onClick={() => navigate(`/factura/${fac.id}`)}
                          style={{ 
                            background: '#3498db', color: '#fff', border: 'none', padding: '0.5rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' 
                          }}
                        >
                          👁️ Ver
                        </button>

                        {/* BOTÓN EXCLUSIVO PARA CONVERTIR COTIZACIONES */}
                        {tipoDoc === 'cotizacion' && (
                          <button 
                            onClick={() => convertirAFactura(fac.id)}
                            style={{ 
                              background: '#8e44ad', color: '#fff', border: 'none', padding: '0.5rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' 
                            }}
                          >
                            ⚡ A Factura
                          </button>
                        )}

                        <button 
                          onClick={() => alternarEstado(fac.id, fac.estado)}
                          style={{ 
                            background: esPagada ? '#e74c3c' : '#27ae60', 
                            color: '#fff', border: 'none', padding: '0.5rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' 
                          }}
                        >
                          {esPagada ? 'Marcar Pendiente ↩️' : 'Marcar Pagada ✔️'}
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