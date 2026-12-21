import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import { IconMail, IconPhone, IconCheck } from './Iconos';

const svgProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { flexShrink: 0 }
};

const IconArrowLeft = () => (
  <svg {...svgProps}>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
);

const IconPrinter = () => (
  <svg {...svgProps}>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect width="12" height="8" x="6" y="14" />
  </svg>
);

const IconDownload = () => (
  <svg {...svgProps}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const IconLink = () => (
  <svg {...svgProps}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const IconShareMsg = () => (
  <svg {...svgProps}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const ETIQUETAS_TIPO = {
  factura: 'Comprobante de Venta',
  cotizacion: 'Cotización / Presupuesto',
  recibo: 'Recibo de Pago',
  guia_entrega: 'Guía de Entrega',
  nota_credito: 'Nota de Crédito'
};

export default function DetalleFactura() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [factura, setFactura] = useState(null);
  const [plantilla, setPlantilla] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);

  const componenteRef = useRef();

  const usuarioGuardado = (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('usuario') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  })();

  const descargarPDF = () => {
    const elemento = componenteRef.current;
    const opciones = {
      margin: [10, 10, 10, 10],
      filename: `Documento_${factura.numero_factura}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opciones).from(elemento).save();
  };

  const ejecutarImpresionDirecta = () => {
    window.print();
  };

  const copiarEnlace = () => {
    const urlPublica = `${window.location.origin}/ver-factura/${id}`;
    navigator.clipboard.writeText(urlPublica);
    setEnlaceCopiado(true);
    setTimeout(() => setEnlaceCopiado(false), 2500);
  };

  const enviarWhatsApp = () => {
    const urlPublica = `${window.location.origin}/ver-factura/${id}`;
    const msj = encodeURIComponent(
      `Hola ${factura.cliente_nombre}, comparto el documento #${factura.numero_factura} por un total de $${Number(factura.monto || 0).toFixed(2)}. Puedes verlo aquí: ${urlPublica}`
    );
    window.open(`https://wa.me/${factura.cliente_telefono || ''}?text=${msj}`, '_blank');
  };

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [resFactura, resPlantilla] = await Promise.all([
          fetch(`http://localhost:5000/api/facturas/${id}`, { headers }),
          fetch('http://localhost:5000/api/plantillas', { headers })
        ]);

        const dataFactura = await resFactura.json();
        const dataPlantilla = await resPlantilla.json();

        if (resFactura.ok && dataFactura.status === 'success') {
          setFactura(dataFactura.data);
        }

        if (resPlantilla.ok && dataPlantilla.status === 'success' && Array.isArray(dataPlantilla.data)) {
          setPlantilla(dataPlantilla.data);
        } else {
          setPlantilla([
            { id: '1', tipo: 'cabecera' },
            { id: '2', tipo: 'cliente' },
            { id: '3', tipo: 'tabla' },
            { id: '4', tipo: 'totales' }
          ]);
        }
      } catch (error) {
        console.error('Error al cargar el documento:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, [id]);

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)', fontWeight: 600 }}>
        Cargando documento...
      </div>
    );
  }

  if (!factura) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#b91c1c', fontWeight: 700 }}>
        No se encontró el documento solicitado.
      </div>
    );
  }

  const listaBloques = Array.isArray(plantilla) ? plantilla : [];
  const bloqueCabecera = listaBloques.find(
    (b) => b.tipo === 'cabecera' || String(b.id || '').includes('cabecera') || String(b.id || '').includes('logo')
  );
  const logoUrl = bloqueCabecera?.logoUrl;

  const detalles = Array.isArray(factura.detalles) ? factura.detalles : [];
  const subtotalCalculado = detalles.reduce(
    (acc, item) => acc + Number(item.subtotal ?? Number(item.cantidad || 0) * Number(item.precio_unitario || 0)),
    0
  );
  const pctImpuesto = Number(factura.impuesto_porcentaje || 0);
  const pctRetencion = Number(factura.retencion_porcentaje || 0);
  const montoImpuesto = subtotalCalculado * (pctImpuesto / 100);
  const montoRetencion = subtotalCalculado * (pctRetencion / 100);
  const mostrarDesglose = pctImpuesto > 0 || pctRetencion > 0;

  const btnSecundario = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.62rem 1rem',
    background: 'var(--bg-surface)',
    color: 'var(--text-main)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-btn)',
    fontFamily: 'var(--font-body)',
    fontWeight: 600,
    fontSize: '0.86rem',
    cursor: 'pointer',
    boxShadow: '0 2px 0 rgba(0, 0, 0, 0.08)'
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* REGLAS DE IMPRESIÓN DIRECTA */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #hoja-factura, #hoja-factura * {
            visibility: visible;
          }
          #hoja-factura {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 20px !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* BARRA SUPERIOR UNIFICADA (SIN COLORES SATURADOS) */}
      <div
        className="no-print"
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.65rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem'
        }}
      >
        <button onClick={() => navigate('/facturas/historial')} style={btnSecundario}>
          <IconArrowLeft />
          <span>Volver</span>
        </button>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button onClick={ejecutarImpresionDirecta} style={btnSecundario}>
            <IconPrinter />
            <span>Imprimir</span>
          </button>

          <button
            onClick={descargarPDF}
            className="gi-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <IconDownload />
            <span>Descargar PDF</span>
          </button>

          <button onClick={copiarEnlace} style={btnSecundario}>
            {enlaceCopiado ? <IconCheck size={16} /> : <IconLink />}
            <span>{enlaceCopiado ? 'Enlace copiado' : 'Copiar Enlace'}</span>
          </button>

          <button
            onClick={enviarWhatsApp}
            style={{
              ...btnSecundario,
              background: 'var(--secondary)',
              color: '#ffffff',
              borderColor: 'rgba(0,0,0,0.2)'
            }}
          >
            <IconShareMsg />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* HOJA A4 EJECUTIVA */}
      <div
        id="hoja-factura"
        ref={componenteRef}
        style={{
          width: '100%',
          background: '#ffffff',
          color: '#181b20',
          padding: 'clamp(1.25rem, 4vw, 2.75rem)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-tactile)',
          minHeight: '960px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}
      >
        <div>
          {/* CABECERA CON LOGO Y FOLIO */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '1rem',
              borderBottom: '2px solid #e5e7eb',
              paddingBottom: '1.25rem',
              marginBottom: '1.5rem'
            }}
          >
            <div>
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt="Logo Empresa"
                  style={{ maxHeight: '76px', maxWidth: '220px', objectFit: 'contain', marginBottom: '0.65rem', display: 'block' }}
                />
              )}
              <h1 style={{ color: '#111827', margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700 }}>
                {usuarioGuardado?.nombre_empresa || 'GrandInvoice'}
              </h1>
              <p style={{ color: '#6b7280', margin: '0.25rem 0 0 0', fontSize: '0.88rem' }}>
                {ETIQUETAS_TIPO[factura.tipo_documento] || 'Comprobante de Venta'}
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: '#111827',
                  margin: 0,
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em'
                }}
              >
                #{factura.numero_factura}
              </div>
              <p style={{ margin: '0.3rem 0 0 0', color: '#6b7280', fontSize: '0.84rem' }}>
                Fecha: {new Date(factura.fecha_emision).toLocaleDateString()}
              </p>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '0.5rem',
                  padding: '0.25rem 0.7rem',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  backgroundColor: factura.estado === 'pagada' ? '#dcfce7' : '#fef3c7',
                  color: factura.estado === 'pagada' ? '#166534' : '#92400e',
                  border: factura.estado === 'pagada' ? '1px solid #bbf7d0' : '1px solid #fde68a',
                  textTransform: 'uppercase'
                }}
              >
                {factura.estado || 'PENDIENTE'}
              </span>
            </div>
          </div>

          {/* DATOS DEL CLIENTE (CON ICONOS SVG LIMPIOS) */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '1.1rem 1.25rem',
              borderRadius: '8px',
              marginBottom: '1.75rem'
            }}
          >
            <span
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                color: '#64748b',
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '0.35rem'
              }}
            >
              Facturado a
            </span>
            <h3 style={{ margin: '0 0 0.45rem 0', color: '#0f172a', fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
              {factura.cliente_nombre}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: '#475569', fontSize: '0.88rem' }}>
              {factura.cliente_email && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <IconMail size={14} />
                  <span>{factura.cliente_email}</span>
                </span>
              )}
              {factura.cliente_telefono && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                  <IconPhone size={14} />
                  <span>{factura.cliente_telefono}</span>
                </span>
              )}
            </div>
          </div>

          {/* TABLA DE ARTÍCULOS */}
          <div style={{ width: '100%', overflowX: 'auto', marginBottom: '1.75rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '480px' }}>
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    fontFamily: 'var(--font-mono)',
                    textTransform: 'uppercase',
                    fontSize: '0.72rem',
                    letterSpacing: '0.05em',
                    borderTop: '1px solid #cbd5e1',
                    borderBottom: '1px solid #cbd5e1'
                  }}
                >
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Descripción</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Cant.</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>P. Unitario</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detalles.length > 0 ? (
                  detalles.map((item, idx) => (
                    <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.85rem 0.75rem', color: '#0f172a', fontWeight: 500 }}>
                        {item.descripcion}
                      </td>
                      <td style={{ padding: '0.85rem 0.75rem', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#475569' }}>
                        {item.cantidad}
                      </td>
                      <td style={{ padding: '0.85rem 0.75rem', textAlign: 'right', fontFamily: 'var(--font-mono)', color: '#475569' }}>
                        ${Number(item.precio_unitario || 0).toFixed(2)}
                      </td>
                      <td style={{ padding: '0.85rem 0.75rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#0f172a' }}>
                        ${Number(item.subtotal ?? Number(item.cantidad || 0) * Number(item.precio_unitario || 0)).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b' }}>
                      Sin detalles registrados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BLOQUE DE TOTALES AL PIE DE LA HOJA */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '2px solid #e2e8f0', paddingTop: '1.25rem' }}>
          <div style={{ minWidth: '240px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {mostrarDesglose && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#475569' }}>
                  <span>Subtotal:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>${subtotalCalculado.toFixed(2)}</span>
                </div>
                {pctImpuesto > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#475569' }}>
                    <span>{factura.impuesto_nombre || 'Impuesto'} ({pctImpuesto}%):</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>+${montoImpuesto.toFixed(2)}</span>
                  </div>
                )}
                {pctRetencion > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#92400e' }}>
                    <span>Retención ({pctRetencion}%):</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>-${montoRetencion.toFixed(2)}</span>
                  </div>
                )}
              </>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingTop: mostrarDesglose ? '0.5rem' : 0,
                borderTop: mostrarDesglose ? '1px solid #cbd5e1' : 'none'
              }}
            >
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: '#334155', marginRight: '1rem' }}>
                TOTAL:
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.65rem', fontWeight: 700, color: '#0f172a' }}>
                ${Number(factura.monto || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}