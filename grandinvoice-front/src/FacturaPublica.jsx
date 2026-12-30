import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import { IconMail, IconCheck } from './Iconos';
import './theme.css';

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

const IconPrinter = () => (
  <svg {...sProps(16)}>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  </svg>
);

const IconDownload = () => (
  <svg {...sProps(16)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const IconPhone = () => (
  <svg {...sProps(14)}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconCreditCard = () => (
  <svg {...sProps(16)}>
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
);

const IconCopy = () => (
  <svg {...sProps(13)}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const TXT = {
  es: {
    cargando: 'Cargando comprobante...',
    noExiste: 'Este comprobante no existe o no está disponible.',
    portalTag: 'COMPROBANTE DIGITAL',
    btnImprimir: 'Imprimir',
    btnPdf: 'Descargar PDF',
    docSubtitulo: 'Documento Comercial Oficial',
    fecha: 'Fecha de emisión',
    estadoPagada: 'PAGADA',
    estadoPendiente: 'PENDIENTE',
    facturadoA: 'Facturado a',
    colDesc: 'Descripción / Detalle',
    colCant: 'Cant.',
    colPrecio: 'P. Unitario',
    colSubtotal: 'Subtotal',
    sinDetalles: 'Sin detalles registrados en este comprobante.',
    subtotal: 'Subtotal',
    total: 'TOTAL A PAGAR',
    pagoTitulo: 'Formas y Datos de Pago',
    pagoSub: 'Utiliza cualquiera de los siguientes canales para liquidar este documento:',
    banco: 'Transferencia Bancaria',
    titular: 'Titular',
    cuenta: 'Cuenta',
    zelle: 'Pago vía Zelle',
    paypal: 'Pago vía PayPal',
    whatsappCobro: 'Enviar comprobante',
    copiar: 'Copiar',
    copiado: 'Copiado',
    notasDoc: 'Observaciones y Términos',
    idFiscal: 'ID Fiscal / RUC'
  },
  en: {
    cargando: 'Loading document...',
    noExiste: 'This document does not exist or is no longer available.',
    portalTag: 'DIGITAL DOCUMENT',
    btnImprimir: 'Print',
    btnPdf: 'Download PDF',
    docSubtitulo: 'Official Commercial Document',
    fecha: 'Issue date',
    estadoPagada: 'PAID',
    estadoPendiente: 'PENDING',
    facturadoA: 'Billed to',
    colDesc: 'Description / Item',
    colCant: 'Qty',
    colPrecio: 'Unit Price',
    colSubtotal: 'Subtotal',
    sinDetalles: 'No line items recorded on this document.',
    subtotal: 'Subtotal',
    total: 'TOTAL DUE',
    pagoTitulo: 'Payment Methods & Billing Details',
    pagoSub: 'Use any of the following methods to settle this document:',
    banco: 'Bank Transfer / Wire',
    titular: 'Account Holder',
    cuenta: 'Account',
    zelle: 'Pay via Zelle',
    paypal: 'Pay via PayPal',
    whatsappCobro: 'Send receipt',
    copiar: 'Copy',
    copiado: 'Copied',
    notasDoc: 'Notes & Terms',
    idFiscal: 'Tax ID / EIN'
  }
};

export default function FacturaPublica() {
  const { id } = useParams();
  const [lang, setLang] = useState(() => localStorage.getItem('gi_lang') || 'en');
  const [factura, setFactura] = useState(null);
  const [plantilla, setPlantilla] = useState([]);
  const [datosPago, setDatosPago] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [copiadoCampo, setCopiadoCampo] = useState('');

  const componenteRef = useRef();
  const t = TXT[lang] || TXT.es;

  const cambiarIdioma = (nuevo) => {
    setLang(nuevo);
    localStorage.setItem('gi_lang', nuevo);
  };

  const copiarTexto = (clave, valor) => {
    if (!valor) return;
    navigator.clipboard?.writeText(valor);
    setCopiadoCampo(clave);
    setTimeout(() => setCopiadoCampo(''), 2000);
  };

  const descargarPDF = () => {
    const elemento = componenteRef.current;
    const opciones = {
      margin: [8, 8, 8, 8],
      filename: `Comprobante_${factura.numero_factura}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opciones).from(elemento).save();
  };

  useEffect(() => {
    const cargarDatosPublicos = async () => {
      try {
        const resFactura = await fetch(`http://localhost:5000/api/facturas/publica/${id}`);
        const dataFactura = await resFactura.json();

        if (resFactura.ok && dataFactura.status === 'success') {
          const doc = dataFactura.data;
          setFactura(doc);

          if (doc.plantilla_config) {
            try {
              const parsed =
                typeof doc.plantilla_config === 'string'
                  ? JSON.parse(doc.plantilla_config)
                  : doc.plantilla_config;
              setPlantilla(Array.isArray(parsed) ? parsed : []);
            } catch {
              setPlantilla([]);
            }
          }

          // Prioriza datos_pago enviados por backend y respalda con localStorage
          let pagoConfig = null;
          if (doc.datos_pago) {
            try {
              pagoConfig =
                typeof doc.datos_pago === 'string' ? JSON.parse(doc.datos_pago) : doc.datos_pago;
            } catch {
              pagoConfig = null;
            }
          }
          if (!pagoConfig) {
            try {
              const localPago = localStorage.getItem('gi_datos_pago');
              if (localPago) pagoConfig = JSON.parse(localPago);
            } catch {
              pagoConfig = null;
            }
          }
          setDatosPago(pagoConfig);
        }
      } catch (error) {
        console.error('Error al cargar factura pública:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosPublicos();
  }, [id]);

  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
        {t.cargando}
      </div>
    );
  }

  if (!factura) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid #fca5a5',
            borderLeft: '4px solid #b91c1c',
            padding: '1.5rem 2rem',
            borderRadius: '12px',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            color: '#991b1b'
          }}
        >
          {t.noExiste}
        </div>
      </div>
    );
  }

  const bloqueCabecera = plantilla.find(
    (b) => b.tipo === 'cabecera' || (b.id && (b.id.includes('cabecera') || b.id.includes('logo')))
  );
  const bloqueTerminos = plantilla.find((b) => b.tipo === 'terminos' || b.tipo === 'notas');
  const logoUrl = bloqueCabecera?.logoUrl;

  const tieneDatosPago =
    datosPago &&
    (datosPago.bancoNombre ||
      datosPago.bancoNumero ||
      datosPago.zelleEmail ||
      datosPago.paypalLink ||
      datosPago.instrucciones);

  const esPagada = factura.estado === 'pagada' || factura.estado === 'paid';

  return (
    <div style={{ minHeight: '100vh', padding: '1.75rem 1rem 3rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #hoja-publica, #hoja-publica * { visibility: visible; }
          #hoja-publica {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            padding: 20px !important;
          }
          .no-print { display: none !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
        .gi-pub-pay-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.85rem;
        }
      `}</style>

      {/* BARRA SUPERIOR DE ACCIONES PARA EL CLIENTE */}
      <div
        className="no-print"
        style={{
          width: '100%',
          maxWidth: '860px',
          background: 'var(--bg-rail)',
          color: 'var(--text-rail)',
          padding: '0.85rem 1.15rem',
          borderRadius: '12px',
          marginBottom: '1.35rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          boxShadow: '0 10px 25px rgba(28, 33, 30, 0.14)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="gi-led" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.06em' }}>
            {t.portalTag} · #{factura.numero_factura}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <div className="gi-switcher" style={{ padding: '0.18rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
            <button
              type="button"
              onClick={() => cambiarIdioma('es')}
              className={`gi-switch-pill ${lang === 'es' ? 'active' : ''}`}
              style={{
                padding: '0.25rem 0.55rem',
                fontSize: '0.72rem',
                fontFamily: 'var(--font-mono)',
                color: lang === 'es' ? 'var(--text-main)' : 'var(--text-rail-muted)'
              }}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => cambiarIdioma('en')}
              className={`gi-switch-pill ${lang === 'en' ? 'active' : ''}`}
              style={{
                padding: '0.25rem 0.55rem',
                fontSize: '0.72rem',
                fontFamily: 'var(--font-mono)',
                color: lang === 'en' ? 'var(--text-main)' : 'var(--text-rail-muted)'
              }}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 0.95rem',
              background: 'var(--bg-rail-card)',
              color: '#f8fafc',
              border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.84rem'
            }}
          >
            <IconPrinter />
            <span>{t.btnImprimir}</span>
          </button>

          <button
            type="button"
            onClick={descargarPDF}
            className="gi-btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.58rem 1.05rem',
              fontSize: '0.84rem'
            }}
          >
            <IconDownload />
            <span>{t.btnPdf}</span>
          </button>
        </div>
      </div>

      {/* HOJA A4 LIMPIA DEL EMISOR */}
      <div
        id="hoja-publica"
        ref={componenteRef}
        style={{
          width: '100%',
          maxWidth: '860px',
          background: '#ffffff',
          color: '#1c211e',
          padding: '2.5rem',
          borderRadius: '12px',
          border: '1px solid var(--border-strong)',
          boxShadow: '0 14px 35px rgba(28, 33, 30, 0.1)',
          boxSizing: 'border-box'
        }}
      >
        {/* ENCABEZADO EMPRESA Y FOLIO */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1.25rem',
            borderBottom: '2px solid #1c211e',
            paddingBottom: '1.35rem',
            marginBottom: '1.5rem'
          }}
        >
          <div>
            {logoUrl && (
              <img
                src={logoUrl}
                alt={factura.empresa_nombre || 'Logo'}
                style={{
                  maxHeight: '78px',
                  maxWidth: '230px',
                  objectFit: 'contain',
                  marginBottom: '0.65rem',
                  display: 'block'
                }}
              />
            )}
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 700, color: '#1c211e' }}>
              {factura.empresa_nombre || bloqueCabecera?.titulo || 'Comprobante Comercial'}
            </h1>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.86rem', color: '#5c6660' }}>
              {t.docSubtitulo}
            </p>
            {datosPago?.idFiscal && (
              <p style={{ margin: '0.25rem 0 0 0', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#5c6660' }}>
                {t.idFiscal}: {datosPago.idFiscal}
              </p>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.45rem',
                fontWeight: 700,
                color: '#c4512c'
              }}
            >
              #{factura.numero_factura}
            </div>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.84rem', color: '#5c6660' }}>
              {t.fecha}: {new Date(factura.fecha_emision).toLocaleDateString()}
            </p>
            <span
              style={{
                display: 'inline-block',
                marginTop: '0.55rem',
                padding: '0.28rem 0.75rem',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                backgroundColor: esPagada ? '#dcfce7' : '#fef3c7',
                color: esPagada ? '#166534' : '#92400e',
                border: esPagada ? '1px solid #86efac' : '1px solid #fcd34d',
                letterSpacing: '0.04em'
              }}
            >
              {esPagada ? t.estadoPagada : t.estadoPendiente}
            </span>
          </div>
        </div>

        {/* BLOQUE RECEPTOR */}
        <div
          style={{
            backgroundColor: '#f9f8f5',
            border: '1px solid #e2dfd7',
            borderRadius: '10px',
            padding: '1.1rem 1.25rem',
            marginBottom: '1.65rem'
          }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 700, color: '#5c6660', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
            {t.facturadoA}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.12rem', color: '#1c211e', marginBottom: '0.35rem' }}>
            {factura.cliente_nombre}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', fontSize: '0.86rem', color: '#5c6660' }}>
            {factura.cliente_email && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <IconMail size={14} />
                <span>{factura.cliente_email}</span>
              </span>
            )}
            {factura.cliente_telefono && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <IconPhone />
                <span>{factura.cliente_telefono}</span>
              </span>
            )}
          </div>
        </div>

        {/* TABLA DE ÍTEMS */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.65rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#1c211e', color: '#f5f4ef', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '0.75rem 0.85rem', textAlign: 'left', borderTopLeftRadius: '8px' }}>{t.colDesc}</th>
              <th style={{ padding: '0.75rem 0.85rem', textAlign: 'center' }}>{t.colCant}</th>
              <th style={{ padding: '0.75rem 0.85rem', textAlign: 'right' }}>{t.colPrecio}</th>
              <th style={{ padding: '0.75rem 0.85rem', textAlign: 'right', borderTopRightRadius: '8px' }}>{t.colSubtotal}</th>
            </tr>
          </thead>
          <tbody>
            {factura.detalles && factura.detalles.length > 0 ? (
              factura.detalles.map((item, idx) => (
                <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2dfd7' }}>
                  <td style={{ padding: '0.85rem', color: '#1c211e', fontWeight: 500, fontSize: '0.92rem' }}>
                    {item.descripcion}
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#5c6660', fontSize: '0.88rem' }}>
                    {item.cantidad}
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'right', fontFamily: 'var(--font-mono)', color: '#5c6660', fontSize: '0.88rem' }}>
                    ${Number(item.precio_unitario || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: '0.85rem', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#1c211e', fontSize: '0.92rem' }}>
                    ${Number(item.subtotal || 0).toFixed(2)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: '1.5rem', textAlign: 'center', color: '#5c6660', fontSize: '0.9rem' }}>
                  {t.sinDetalles}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* TOTALES */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.75rem' }}>
          <div
            style={{
              minWidth: '260px',
              background: '#f9f8f5',
              border: '1px solid #d1cdc2',
              borderRadius: '10px',
              padding: '1rem 1.25rem'
            }}
          >
            {factura.subtotal !== undefined && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#5c6660', marginBottom: '0.4rem' }}>
                <span>{t.subtotal}:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>${Number(factura.subtotal).toFixed(2)}</span>
              </div>
            )}
            {Number(factura.impuesto) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#c4512c', marginBottom: '0.4rem' }}>
                <span>{factura.nombre_impuesto || 'IVA'} ({factura.porcentaje_impuesto || ''}%):</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>+${Number(factura.impuesto).toFixed(2)}</span>
              </div>
            )}
            {Number(factura.retencion) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#1d4ed8', marginBottom: '0.4rem' }}>
                <span>Retención ({factura.porcentaje_retencion || ''}%):</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>-${Number(factura.retencion).toFixed(2)}</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                borderTop: '1px solid #d1cdc2',
                paddingTop: '0.55rem',
                marginTop: '0.35rem'
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700, color: '#5c6660' }}>
                {t.total}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.55rem', fontWeight: 700, color: '#1c211e' }}>
                ${Number(factura.monto || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* BLOQUE DE FORMAS Y DATOS DE PAGO */}
        {tieneDatosPago && (
          <div
            style={{
              background: '#f9f8f5',
              border: '1px solid #d1cdc2',
              borderLeft: '4px solid #2b4c7e',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#1c211e', marginBottom: '0.2rem' }}>
              <span style={{ color: '#2b4c7e', display: 'flex' }}>
                <IconCreditCard />
              </span>
              <span>{t.pagoTitulo}</span>
            </div>
            <p style={{ margin: '0 0 0.95rem 0', fontSize: '0.84rem', color: '#5c6660' }}>
              {t.pagoSub}
            </p>

            <div className="gi-pub-pay-grid">
              {(datosPago.bancoNombre || datosPago.bancoNumero) && (
                <div style={{ background: '#ffffff', border: '1px solid #e2dfd7', borderRadius: '8px', padding: '0.85rem' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, color: '#2b4c7e', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    {t.banco}
                  </div>
                  {datosPago.bancoNombre && (
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1c211e' }}>
                      {datosPago.bancoNombre} {datosPago.bancoTipoCuenta ? `(${datosPago.bancoTipoCuenta})` : ''}
                    </div>
                  )}
                  {datosPago.bancoTitular && (
                    <div style={{ fontSize: '0.82rem', color: '#5c6660', marginTop: '0.2rem' }}>
                      {t.titular}: {datosPago.bancoTitular}
                    </div>
                  )}
                  {datosPago.bancoNumero && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.45rem', background: '#f4f3ee', padding: '0.35rem 0.55rem', borderRadius: '6px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700 }}>
                        {datosPago.bancoNumero}
                      </span>
                      <button
                        type="button"
                        className="no-print"
                        onClick={() => copiarTexto('banco', datosPago.bancoNumero)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          border: 'none',
                          background: 'transparent',
                          color: '#2b4c7e',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {copiadoCampo === 'banco' ? <IconCheck size={13} /> : <IconCopy />}
                        <span>{copiadoCampo === 'banco' ? t.copiado : t.copiar}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {datosPago.zelleEmail && (
                <div style={{ background: '#ffffff', border: '1px solid #e2dfd7', borderRadius: '8px', padding: '0.85rem' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    {t.zelle}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', background: '#f4f3ee', padding: '0.4rem 0.55rem', borderRadius: '6px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700, wordBreak: 'break-all' }}>
                      {datosPago.zelleEmail}
                    </span>
                    <button
                      type="button"
                      className="no-print"
                      onClick={() => copiarTexto('zelle', datosPago.zelleEmail)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        border: 'none',
                        background: 'transparent',
                        color: '#6d28d9',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        flexShrink: 0
                      }}
                    >
                      {copiadoCampo === 'zelle' ? <IconCheck size={13} /> : <IconCopy />}
                      <span>{copiadoCampo === 'zelle' ? t.copiado : t.copiar}</span>
                    </button>
                  </div>
                </div>
              )}

              {datosPago.paypalLink && (
                <div style={{ background: '#ffffff', border: '1px solid #e2dfd7', borderRadius: '8px', padding: '0.85rem' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    {t.paypal}
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#1c211e', wordBreak: 'break-all' }}>
                    {datosPago.paypalLink}
                  </div>
                </div>
              )}
            </div>

            {(datosPago.instrucciones || datosPago.telefonoCobro) && (
              <div style={{ marginTop: '0.85rem', paddingTop: '0.7rem', borderTop: '1px dashed #d1cdc2', fontSize: '0.82rem', color: '#5c6660', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                {datosPago.instrucciones && <span>{datosPago.instrucciones}</span>}
                {datosPago.telefonoCobro && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#1c211e' }}>
                    {t.whatsappCobro}: {datosPago.telefonoCobro}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* TÉRMINOS / NOTAS DE PLANTILLA SI EXISTEN */}
        {(factura.notas || bloqueTerminos?.contenido) && (
          <div style={{ fontSize: '0.82rem', color: '#5c6660', borderTop: '1px solid #e2dfd7', paddingTop: '0.85rem' }}>
            <strong style={{ display: 'block', color: '#1c211e', marginBottom: '0.2rem' }}>{t.notasDoc}:</strong>
            <span>{factura.notas || bloqueTerminos?.contenido}</span>
          </div>
        )}
      </div>
    </div>
  );
}