import { useState, useEffect, useCallback } from 'react';
import { IconChart, IconAlert, IconUsers, IconPackage } from './Iconos';

const sProps = (size = 16) => ({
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

const IconDownload = () => (
  <svg {...sProps(16)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const IconPrinter = () => (
  <svg {...sProps(16)}>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect width="12" height="8" x="6" y="14" />
  </svg>
);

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
        headers: { Authorization: `Bearer ${token}` }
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
      ...filas.map((f) =>
        [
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
        ]
          .map(escapar)
          .join(',')
      )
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

  const btnSecundario = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.65rem 1.05rem',
    background: 'var(--bg-surface)',
    color: 'var(--text-main)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-btn)',
    fontFamily: 'var(--font-body)',
    fontWeight: 600,
    fontSize: '0.88rem',
    cursor: 'pointer',
    boxShadow: '0 2px 0 rgba(0, 0, 0, 0.06)'
  };

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>

      {/* CABECERA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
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
            Reportes y Métricas Financieras
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            {fechaInicio || fechaFin
              ? `Período: ${fechaInicio || 'Inicio'} al ${fechaFin || 'Hoy'}`
              : 'Resumen acumulado histórico'}
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button onClick={() => window.print()} style={btnSecundario}>
            <IconPrinter />
            <span>Imprimir / PDF</span>
          </button>

          <button
            onClick={exportarCSV}
            className="gi-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <IconDownload />
            <span>Exportar Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* BARRA DE FILTROS DE FECHA */}
      <div
        className="no-print"
        style={{
          background: 'var(--bg-surface)',
          padding: '0.95rem 1.15rem',
          borderRadius: 'var(--radius-card)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-tactile)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.9rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem'
        }}
      >
        <div className="gi-switcher">
          {[
            { id: 'todo', label: 'Todo el historial' },
            { id: 'mes', label: 'Este mes' },
            { id: 'anio', label: 'Este año' }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => aplicarPeriodo(btn.id)}
              className={`gi-switch-pill ${periodo === btn.id ? 'active' : ''}`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--text-muted)'
            }}
          >
            <span>Desde:</span>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => {
                setPeriodo('personalizado');
                setFechaInicio(e.target.value);
              }}
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface-alt)',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem'
              }}
            />
          </label>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--text-muted)'
            }}
          >
            <span>Hasta:</span>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => {
                setPeriodo('personalizado');
                setFechaFin(e.target.value);
              }}
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface-alt)',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem'
              }}
            />
          </label>
        </div>
      </div>

      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            padding: '0.85rem 1rem',
            borderRadius: '8px',
            fontWeight: 600,
            marginBottom: '1.5rem'
          }}
        >
          <IconAlert size={18} />
          <span>{error}</span>
        </div>
      )}

      {cargando ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Calculando métricas financieras...
        </div>
      ) : (
        <>
          {/* TARJETAS KPI PRINCIPALES */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '1.1rem',
              marginBottom: '1.1rem'
            }}
          >
            <div
              style={{
                background: 'var(--bg-surface)',
                padding: '1.3rem',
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
                  letterSpacing: '0.05em',
                  color: 'var(--secondary)',
                  marginBottom: '0.4rem'
                }}
              >
                VENTAS COBRADAS
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {formatoMoneda(resumen.total_cobrado)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                {resumen.cantidad_ventas} facturas / recibos en total
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface)',
                padding: '1.3rem',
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
                  letterSpacing: '0.05em',
                  color: 'var(--accent)',
                  marginBottom: '0.4rem'
                }}
              >
                CUENTAS POR COBRAR
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {formatoMoneda(resumen.total_pendiente)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                Pendientes de pago
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface)',
                padding: '1.3rem',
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
                  letterSpacing: '0.05em',
                  color: 'var(--secondary)',
                  marginBottom: '0.4rem'
                }}
              >
                IMPUESTOS RECAUDADOS
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {formatoMoneda(resumen.impuesto_cobrado)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                De documentos pagados
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface)',
                padding: '1.3rem',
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
                  letterSpacing: '0.05em',
                  color: 'var(--accent)',
                  marginBottom: '0.4rem'
                }}
              >
                TICKET PROMEDIO
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {formatoMoneda(resumen.ticket_promedio)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                Promedio por venta
              </div>
            </div>
          </div>

          {/* RESUMEN SECUNDARIO (RETENCIONES, COTIZACIONES, NOTAS DE CRÉDITO) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '0.85rem',
              marginBottom: '1.75rem',
              fontSize: '0.88rem'
            }}
          >
            <div
              style={{
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Retenciones acumuladas</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{formatoMoneda(resumen.retencion_acumulada)}</strong>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Cotizaciones ({resumen.cantidad_cotizaciones})</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{formatoMoneda(resumen.monto_cotizaciones)}</strong>
            </div>

            <div
              style={{
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Notas de crédito</span>
              <strong style={{ fontFamily: 'var(--font-mono)' }}>{formatoMoneda(resumen.total_notas_credito)}</strong>
            </div>
          </div>

          {/* GRÁFICO DE BARRAS NATIVO: VENTAS POR MES */}
          <div
            style={{
              background: 'var(--bg-surface)',
              padding: '1.5rem',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-tactile)',
              marginBottom: '1.75rem'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <IconChart size={18} />
                <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                  Evolución Mensual de Ventas
                </h3>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '1.1rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--secondary)', borderRadius: 2 }} />
                  Cobrado
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--accent)', borderRadius: 2 }} />
                  Pendiente
                </span>
              </div>
            </div>

            {ventasMensuales.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.75rem 0', margin: 0 }}>
                Sin movimientos de facturación en este período.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '1rem',
                  height: '215px',
                  paddingTop: '1.5rem',
                  overflowX: 'auto',
                  borderBottom: '2px solid var(--border-color)'
                }}
              >
                {ventasMensuales.map((m) => {
                  const cobrado = Number(m.cobrado || 0);
                  const pendiente = Number(m.pendiente || 0);
                  const totalMes = cobrado + pendiente;
                  const alturaCobrado = (cobrado / maxVentaMes) * 150;
                  const alturaPendiente = (pendiente / maxVentaMes) * 150;

                  return (
                    <div
                      key={m.mes}
                      style={{
                        flex: '1 0 64px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        minWidth: '64px'
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'var(--text-main)',
                          marginBottom: '6px'
                        }}
                      >
                        {formatoMoneda(totalMes)}
                      </span>
                      <div
                        style={{
                          width: '36px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          borderRadius: '4px 4px 0 0',
                          overflow: 'hidden'
                        }}
                      >
                        {pendiente > 0 && (
                          <div
                            title={`Pendiente: ${formatoMoneda(pendiente)}`}
                            style={{ height: `${Math.max(alturaPendiente, 4)}px`, background: 'var(--accent)' }}
                          />
                        )}
                        {cobrado > 0 && (
                          <div
                            title={`Cobrado: ${formatoMoneda(cobrado)}`}
                            style={{ height: `${Math.max(alturaCobrado, 4)}px`, background: 'var(--secondary)' }}
                          />
                        )}
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          marginTop: '8px',
                          paddingBottom: '6px'
                        }}
                      >
                        {formatoMes(m.mes)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* TABLAS: TOP CLIENTES Y TOP PRODUCTOS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
            {/* TOP 5 CLIENTES */}
            <div
              style={{
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-tactile)',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  padding: '0.9rem 1.15rem',
                  background: 'var(--bg-rail)',
                  color: 'var(--text-rail)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <IconUsers size={16} />
                <span>Top 5 Clientes</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr
                      style={{
                        background: 'var(--bg-surface-alt)',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        textAlign: 'left'
                      }}
                    >
                      <th style={{ padding: '0.75rem 1rem' }}>Cliente</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center' }}>Docs</th>
                      <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Facturado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topClientes.length === 0 ? (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                          Sin datos aún
                        </td>
                      </tr>
                    ) : (
                      topClientes.map((c, i) => (
                        <tr key={i} style={{ borderTop: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            {c.cliente}
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                            {c.documentos}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--secondary)' }}>
                            {formatoMoneda(c.total_facturado)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* TOP 5 PRODUCTOS / SERVICIOS */}
            <div
              style={{
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-tactile)',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  padding: '0.9rem 1.15rem',
                  background: 'var(--bg-rail)',
                  color: 'var(--text-rail)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <IconPackage size={16} />
                <span>Top 5 Productos / Servicios</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr
                      style={{
                        background: 'var(--bg-surface-alt)',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        textAlign: 'left'
                      }}
                    >
                      <th style={{ padding: '0.75rem 1rem' }}>Descripción</th>
                      <th style={{ padding: '0.75rem', textAlign: 'center' }}>Cant.</th>
                      <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Ingresos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProductos.length === 0 ? (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                          Sin datos aún
                        </td>
                      </tr>
                    ) : (
                      topProductos.map((p, i) => (
                        <tr key={i} style={{ borderTop: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            {p.producto}
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                            {Number(p.unidades)}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent)' }}>
                            {formatoMoneda(p.ingresos)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}