import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const formatoMoneda = (valor) => {
  return '$' + Number(valor || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatoFechaISO = (fecha) => {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatoMes = (mesStr) => {
  if (!mesStr || !mesStr.includes('-')) return mesStr || '';
  const [anio, mes] = mesStr.split('-');
  const idx = parseInt(mes, 10) - 1;
  return `${MESES_CORTOS[idx] || mes} ${anio}`;
};

export default function Reportes() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Filtros de rango
  const [periodo, setPeriodo] = useState('todo');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  const [reporte, setReporte] = useState({
    resumen: {
      total_cobrado: 0,
      total_pendiente: 0,
      impuesto_cobrado: 0,
      retencion_acumulada: 0,
      total_notas_credito: 0,
      cantidad_ventas: 0,
      ticket_promedio: 0,
      cantidad_cotizaciones: 0,
      monto_cotizaciones: 0
    },
    ventasMensuales: [],
    topClientes: [],
    topProductos: [],
    documentosCsv: []
  });

  const cargarReportes = useCallback(async (inicioParam, finParam) => {
    setCargando(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (inicioParam) params.append('inicio', inicioParam);
      if (finParam) params.append('fin', finParam);

      const queryString = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`http://localhost:5000/api/reportes${queryString}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const json = await res.json();

      if (res.ok && json.status === 'success') {
        setReporte(json.data);
      } else {
        setError(json.message || 'No se pudieron cargar las métricas.');
      }
    } catch (err) {
      console.error('Error cargando reportes:', err);
      setError('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarReportes(fechaInicio, fechaFin);
  }, [cargarReportes, fechaInicio, fechaFin]);

  const aplicarPeriodo = (nuevoPeriodo) => {
    setPeriodo(nuevoPeriodo);
    const hoy = new Date();

    if (nuevoPeriodo === 'todo') {
      setFechaInicio('');
      setFechaFin('');
    } else if (nuevoPeriodo === 'mes') {
      const primero = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      setFechaInicio(formatoFechaISO(primero));
      setFechaFin(formatoFechaISO(hoy));
    } else if (nuevoPeriodo === 'anio') {
      const inicioAnio = new Date(hoy.getFullYear(), 0, 1);
      setFechaInicio(formatoFechaISO(inicioAnio));
      setFechaFin(formatoFechaISO(hoy));
    }
  };

  const exportarCSV = () => {
    const filas = reporte.documentosCsv || [];
    if (filas.length === 0) {
      alert('No hay documentos en este rango para exportar.');
      return;
    }

    const escapar = (val) => {
      const texto = String(val ?? '');
      return `"${texto.replace(/"/g, '""')}"`;
    };

    const encabezados = [
      'No. Documento',
      'Tipo',
      'Fecha',
      'Cliente',
      'Subtotal',
      'Nombre Impuesto',
      '% Impuesto',
      'Monto Impuesto',
      'Retención',
      'Total',
      'Estado'
    ];

    const lineas = [
      encabezados.map(escapar).join(','),
      ...filas.map((f) => [
        f.numero_factura,
        f.tipo_documento,
        f.fecha_emision ? new Date(f.fecha_emision).toLocaleDateString() : '',
        f.cliente,
        Number(f.subtotal || 0).toFixed(2),
        f.impuesto_nombre,
        Number(f.impuesto_porcentaje || 0).toFixed(3),
        Number(f.impuesto_monto || 0).toFixed(2),
        Number(f.retencion_monto || 0).toFixed(2),
        Number(f.total || 0).toFixed(2),
        f.estado
      ].map(escapar).join(','))
    ];

    // BOM UTF-8 para que Excel abra bien tildes y eñes
    const csvContenido = '\uFEFF' + lineas.join('\r\n');
    const blob = new Blob([csvContenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reporte_grandinvoice_${formatoFechaISO(new Date())}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
  };

  const { resumen, ventasMensuales, topClientes, topProductos } = reporte;

  const maxVentaMes = Math.max(
    ...ventasMensuales.map((m) => Number(m.cobrado || 0) + Number(m.pendiente || 0)),
    1
  );

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', fontFamily: 'system-ui, sans-serif', color: '#2c3e50' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>

      {/* CABECERA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.4rem 0' }}>📊 Reportes y Métricas Financieras</h1>
          <p style={{ margin: 0, color: '#7f8c8d' }}>
            {fechaInicio || fechaFin
              ? `Período: ${fechaInicio || 'Inicio'} al ${fechaFin || 'Hoy'}`
              : 'Resumen acumulado histórico'}
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            onClick={exportarCSV}
            style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '0.7rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            📥 Exportar Excel (CSV)
          </button>
          <button
            onClick={() => window.print()}
            style={{ background: '#2980b9', color: '#fff', border: 'none', padding: '0.7rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            🖨️ Imprimir / PDF
          </button>
          <button
            onClick={() => navigate('/')}
            style={{ background: '#95a5a6', color: '#fff', border: 'none', padding: '0.7rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ⬅ Volver al Tablero
          </button>
        </div>
      </div>

      {/* BARRA DE FILTROS DE FECHA */}
      <div className="no-print" style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '10px', border: '1px solid #ecf0f1', display: 'flex', flexWrap: 'wrap', gap: '0.8rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { id: 'todo', label: 'Todo el historial' },
            { id: 'mes', label: 'Este mes' },
            { id: 'anio', label: 'Este año' }
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => aplicarPeriodo(btn.id)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                border: periodo === btn.id ? '2px solid #3498db' : '1px solid #bdc3c7',
                background: periodo === btn.id ? '#ebf5fb' : '#fff',
                color: periodo === btn.id ? '#2980b9' : '#7f8c8d',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>
            Desde:{' '}
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => { setPeriodo('personalizado'); setFechaInicio(e.target.value); }}
              style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid #bdc3c7' }}
            />
          </label>
          <label style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>
            Hasta:{' '}
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => { setPeriodo('personalizado'); setFechaFin(e.target.value); }}
              style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid #bdc3c7' }}
            />
          </label>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fadbd8', color: '#922b21', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {cargando ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#7f8c8d' }}>Calculando métricas financieras...</div>
      ) : (
        <>
          {/* TARJETAS KPI PRINCIPALES */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: '#e8f8f5', padding: '1.3rem', borderRadius: '12px', borderLeft: '5px solid #27ae60' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#27ae60', marginBottom: '0.4rem' }}>VENTAS COBRADAS</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{formatoMoneda(resumen.total_cobrado)}</div>
              <div style={{ fontSize: '0.8rem', color: '#5d6d7e', marginTop: '0.25rem' }}>{resumen.cantidad_ventas} facturas/recibos en total</div>
            </div>

            <div style={{ background: '#fdf2e9', padding: '1.3rem', borderRadius: '12px', borderLeft: '5px solid #e67e22' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#e67e22', marginBottom: '0.4rem' }}>CUENTAS POR COBRAR</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{formatoMoneda(resumen.total_pendiente)}</div>
              <div style={{ fontSize: '0.8rem', color: '#5d6d7e', marginTop: '0.25rem' }}>Pendientes de pago</div>
            </div>

            <div style={{ background: '#ebf5fb', padding: '1.3rem', borderRadius: '12px', borderLeft: '5px solid #2980b9' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#2980b9', marginBottom: '0.4rem' }}>IMPUESTOS RECAUDADOS</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{formatoMoneda(resumen.impuesto_cobrado)}</div>
              <div style={{ fontSize: '0.8rem', color: '#5d6d7e', marginTop: '0.25rem' }}>De documentos pagados</div>
            </div>

            <div style={{ background: '#f5eef8', padding: '1.3rem', borderRadius: '12px', borderLeft: '5px solid #8e44ad' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#8e44ad', marginBottom: '0.4rem' }}>TICKET PROMEDIO</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{formatoMoneda(resumen.ticket_promedio)}</div>
              <div style={{ fontSize: '0.8rem', color: '#5d6d7e', marginTop: '0.25rem' }}>Promedio por venta</div>
            </div>
          </div>

          {/* RESUMEN SECUNDARIO (RETENCIONES, COTIZACIONES, NOTAS DE CRÉDITO) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', fontSize: '0.9rem' }}>
            <div style={{ background: '#fff', border: '1px solid #ecf0f1', borderRadius: '8px', padding: '0.6rem 1rem' }}>
              Retenciones acumuladas: <strong>{formatoMoneda(resumen.retencion_acumulada)}</strong>
            </div>
            <div style={{ background: '#fff', border: '1px solid #ecf0f1', borderRadius: '8px', padding: '0.6rem 1rem' }}>
              Cotizaciones abiertas: <strong>{resumen.cantidad_cotizaciones}</strong> ({formatoMoneda(resumen.monto_cotizaciones)})
            </div>
            <div style={{ background: '#fff', border: '1px solid #ecf0f1', borderRadius: '8px', padding: '0.6rem 1rem' }}>
              Notas de crédito: <strong>{formatoMoneda(resumen.total_notas_credito)}</strong>
            </div>
          </div>

          {/* GRÁFICO DE BARRAS NATIVO: VENTAS POR MES */}
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #ecf0f1', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.2rem' }}>
              <h3 style={{ margin: 0 }}>Evolución Mensual de Ventas</h3>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#5d6d7e' }}>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#27ae60', borderRadius: 2, marginRight: 5 }} />Cobrado</span>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#f39c12', borderRadius: 2, marginRight: 5 }} />Pendiente</span>
              </div>
            </div>

            {ventasMensuales.length === 0 ? (
              <p style={{ color: '#7f8c8d', textAlign: 'center', padding: '1.5rem 0' }}>Sin movimientos de facturación en este período.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '210px', paddingTop: '1.5rem', overflowX: 'auto', borderBottom: '2px solid #ecf0f1' }}>
                {ventasMensuales.map((m) => {
                  const cobrado = Number(m.cobrado || 0);
                  const pendiente = Number(m.pendiente || 0);
                  const totalMes = cobrado + pendiente;
                  const alturaCobrado = (cobrado / maxVentaMes) * 150;
                  const alturaPendiente = (pendiente / maxVentaMes) * 150;

                  return (
                    <div key={m.mes} style={{ flex: '1 0 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 'bold', color: '#34495e', marginBottom: '4px' }}>
                        {formatoMoneda(totalMes)}
                      </span>
                      <div style={{ width: '36px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', borderRadius: '4px 4px 0 0', overflow: 'hidden' }}>
                        {pendiente > 0 && (
                          <div title={`Pendiente: ${formatoMoneda(pendiente)}`} style={{ height: `${Math.max(alturaPendiente, 4)}px`, background: '#f39c12' }} />
                        )}
                        {cobrado > 0 && (
                          <div title={`Cobrado: ${formatoMoneda(cobrado)}`} style={{ height: `${Math.max(alturaCobrado, 4)}px`, background: '#27ae60' }} />
                        )}
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#7f8c8d', marginTop: '8px', paddingBottom: '6px' }}>
                        {formatoMes(m.mes)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* TABLAS: TOP CLIENTES Y TOP PRODUCTOS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
            {/* TOP 5 CLIENTES */}
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #ecf0f1', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.2rem', background: '#2c3e50', color: '#fff', fontWeight: 'bold' }}>
                🏆 Top 5 Clientes
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', color: '#7f8c8d', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Cliente</th>
                    <th style={{ padding: '0.75rem', textAlign: 'center' }}>Docs</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Facturado</th>
                  </tr>
                </thead>
                <tbody>
                  {topClientes.length === 0 ? (
                    <tr><td colSpan="3" style={{ textAlign: 'center', padding: '1.5rem', color: '#7f8c8d' }}>Sin datos aún</td></tr>
                  ) : (
                    topClientes.map((c, i) => (
                      <tr key={i} style={{ borderTop: '1px solid #ecf0f1' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: '500' }}>{c.cliente}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{c.documentos}</td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 'bold', color: '#27ae60' }}>
                          {formatoMoneda(c.total_facturado)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* TOP 5 PRODUCTOS / SERVICIOS */}
            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #ecf0f1', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.2rem', background: '#2c3e50', color: '#fff', fontWeight: 'bold' }}>
                🔥 Top 5 Productos / Servicios
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', color: '#7f8c8d', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Descripción</th>
                    <th style={{ padding: '0.75rem', textAlign: 'center' }}>Cant.</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Ingresos</th>
                  </tr>
                </thead>
                <tbody>
                  {topProductos.length === 0 ? (
                    <tr><td colSpan="3" style={{ textAlign: 'center', padding: '1.5rem', color: '#7f8c8d' }}>Sin datos aún</td></tr>
                  ) : (
                    topProductos.map((p, i) => (
                      <tr key={i} style={{ borderTop: '1px solid #ecf0f1' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: '500' }}>{p.producto}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>{Number(p.unidades)}</td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 'bold', color: '#2980b9' }}>
                          {formatoMoneda(p.ingresos)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}