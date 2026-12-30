import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconAlert, IconTrash, IconGrid, IconCheck } from './Iconos';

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

const IconWallet = () => (
  <svg {...sProps(18)}>
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const DATOS_PAGO_INICIALES = {
  idFiscal: '',
  telefonoCobro: '',
  bancoNombre: '',
  bancoTipoCuenta: '',
  bancoNumero: '',
  bancoTitular: '',
  zelleEmail: '',
  paypalLink: '',
  instrucciones: ''
};

const TXT = {
  es: {
    titulo: 'Configuración de Cuenta',
    subtitulo: 'Define tus datos de cobro para comprobantes, apariencia visual y seguridad.',
    pagoTitulo: 'Formas y Datos de Pago',
    pagoDesc: 'Esta información aparecerá en el enlace público de tus facturas para facilitar el cobro a tus clientes.',
    lblIdFiscal: 'RUC / NIT / Tax ID de tu Empresa',
    phIdFiscal: 'Ej. 1790012345001 / EIN 12-3456789',
    lblTelCobro: 'WhatsApp / Teléfono para Comprobantes',
    phTelCobro: 'Ej. +1 555 234 5678',
    lblBanco: 'Banco',
    phBanco: 'Ej. Banco Pichincha / Bank of America',
    lblTipoCuenta: 'Tipo de Cuenta',
    phTipoCuenta: 'Ej. Corriente / Checking',
    lblNumCuenta: 'Número de Cuenta / Routing',
    phNumCuenta: 'Ej. 2204589102',
    lblTitular: 'Titular de la Cuenta',
    phTitular: 'Nombre legal o razón social',
    lblZelle: 'Zelle (Correo o Teléfono)',
    phZelle: 'pagos@tuempresa.com',
    lblPaypal: 'PayPal (Correo o enlace PayPal.me)',
    phPaypal: 'https://paypal.me/tuempresa',
    lblNotas: 'Instrucciones Adicionales de Pago',
    phNotas: 'Ej. Por favor indique el número de factura en la referencia de transferencia.',
    btnGuardarPago: 'Guardar Datos de Pago',
    guardadoOk: 'Datos de pago guardados',
    temaTag: 'Apariencia y Plantilla Base',
    temaDefault: 'Consola Estándar',
    temaDesc: 'Personaliza los colores de acento o elige una plantilla sugerida según tu actividad.',
    btnCambiarTema: 'Cambiar Estilo Visual',
    bajaTitulo: 'Zona de Baja Definitiva',
    bajaDesc:
      'Esta acción eliminará permanentemente tu empresa, cartera de clientes, catálogo, documentos emitidos e historial asociado.',
    btnBaja: 'Eliminar Cuenta Definitivamente',
    confirmBaja:
      '¿Estás COMPLETAMENTE seguro de dar de baja tu cuenta? Esta acción borrará todos tus datos y no se puede deshacer.',
    alertBajaOk: 'Tu cuenta ha sido eliminada correctamente.',
    alertBajaErr: 'Error al eliminar la cuenta',
    alertServerErr: 'Error al conectar con el servidor'
  },
  en: {
    titulo: 'Account Settings',
    subtitulo: 'Configure payment methods for your public invoices, visual theme, and account security.',
    pagoTitulo: 'Payment Methods & Billing Details',
    pagoDesc: 'These details appear on your public invoice links so clients can pay you directly.',
    lblIdFiscal: 'Company Tax ID / EIN / VAT',
    phIdFiscal: 'e.g. EIN 12-3456789',
    lblTelCobro: 'WhatsApp / Phone for Payment Receipts',
    phTelCobro: 'e.g. +1 555 234 5678',
    lblBanco: 'Bank Name',
    phBanco: 'e.g. Bank of America / Chase',
    lblTipoCuenta: 'Account Type',
    phTipoCuenta: 'e.g. Checking / Business',
    lblNumCuenta: 'Account / Routing Number',
    phNumCuenta: 'e.g. 00192837465',
    lblTitular: 'Account Holder Name',
    phTitular: 'Legal business name',
    lblZelle: 'Zelle (Email or Phone)',
    phZelle: 'payments@yourcompany.com',
    lblPaypal: 'PayPal (Email or PayPal.me link)',
    phPaypal: 'https://paypal.me/yourcompany',
    lblNotas: 'Additional Payment Instructions',
    phNotas: 'e.g. Please include the invoice number in your transfer memo.',
    btnGuardarPago: 'Save Payment Details',
    guardadoOk: 'Payment details saved',
    temaTag: 'Visual Theme & Starter Preset',
    temaDefault: 'Standard Console',
    temaDesc: 'Customize interface accent colors or apply a visual preset tailored to your workflow.',
    btnCambiarTema: 'Change Visual Style',
    bajaTitulo: 'Permanent Account Deletion',
    bajaDesc:
      'This action will permanently erase your company profile, client directory, catalog, issued documents, and history.',
    btnBaja: 'Delete Account Permanently',
    confirmBaja:
      'Are you COMPLETELY sure you want to close your account? All your data will be erased and cannot be recovered.',
    alertBajaOk: 'Your account has been permanently deleted.',
    alertBajaErr: 'Error deleting account',
    alertServerErr: 'Could not connect to the server'
  }
};

export default function Configuracion() {
  const navigate = useNavigate();
  const [lang, setLang] = useState(() => localStorage.getItem('gi_lang') || 'en');
  const [datosPago, setDatosPago] = useState(DATOS_PAGO_INICIALES);
  const [guardado, setGuardado] = useState(false);

  const nombreTema = localStorage.getItem('gi_entorno_nombre') || TXT[lang].temaDefault;
  const t = TXT[lang] || TXT.es;

  useEffect(() => {
    try {
      const guardadoLocal = localStorage.getItem('gi_datos_pago');
      if (guardadoLocal) {
        setDatosPago({ ...DATOS_PAGO_INICIALES, ...JSON.parse(guardadoLocal) });
      }
    } catch {
      // Ignora JSON inválido
    }
  }, []);

  const cambiarIdioma = (nuevo) => {
    setLang(nuevo);
    localStorage.setItem('gi_lang', nuevo);
    window.dispatchEvent(new Event('gi-lang-change'));
  };

  const handlePagoChange = (e) => {
    setGuardado(false);
    setDatosPago((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const guardarDatosPago = async (e) => {
    e.preventDefault();
    localStorage.setItem('gi_datos_pago', JSON.stringify(datosPago));
    setGuardado(true);

    // Sincronización opcional con backend si el endpoint existe
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch('http://localhost:5000/api/usuarios/configuracion', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ datos_pago: datosPago })
        });
      }
    } catch {
      // Persistencia local ya asegurada
    }

    setTimeout(() => setGuardado(false), 3200);
  };

  const eliminarCuenta = async () => {
    if (!window.confirm(t.confirmBaja)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/usuarios/me', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert(t.alertBajaOk);
        localStorage.clear();
        window.location.href = '/';
      } else {
        alert(data.message || t.alertBajaErr);
      }
    } catch {
      alert(t.alertServerErr);
    }
  };

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: '0.35rem'
  };

  const inputStyle = {
    width: '100%',
    padding: '0.68rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface-alt)',
    color: 'var(--text-main)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.92rem',
    outline: 'none'
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <style>{`
        .gi-cfg-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }
        @media (max-width: 680px) {
          .gi-cfg-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* CABECERA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0 0 0.35rem 0' }}>
            {t.titulo}
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.94rem' }}>
            {t.subtitulo}
          </p>
        </div>

        <div className="gi-switcher" style={{ padding: '0.2rem' }}>
          <button
            type="button"
            onClick={() => cambiarIdioma('es')}
            className={`gi-switch-pill ${lang === 'es' ? 'active' : ''}`}
            style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
          >
            ES
          </button>
          <button
            type="button"
            onClick={() => cambiarIdioma('en')}
            className={`gi-switch-pill ${lang === 'en' ? 'active' : ''}`}
            style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
          >
            EN
          </button>
        </div>
      </div>

      {/* FORMAS Y DATOS DE PAGO */}
      <form
        onSubmit={guardarDatosPago}
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderTop: '4px solid var(--accent)',
          borderRadius: 'var(--radius-card)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-tactile)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.18rem', color: 'var(--text-main)' }}>
            <span style={{ color: 'var(--accent)', display: 'flex' }}>
              <IconWallet />
            </span>
            <span>{t.pagoTitulo}</span>
          </div>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {t.pagoDesc}
          </p>
        </div>

        <div className="gi-cfg-grid">
          <div>
            <label style={labelStyle}>{t.lblIdFiscal}</label>
            <input
              type="text"
              name="idFiscal"
              value={datosPago.idFiscal}
              onChange={handlePagoChange}
              placeholder={t.phIdFiscal}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblTelCobro}</label>
            <input
              type="text"
              name="telefonoCobro"
              value={datosPago.telefonoCobro}
              onChange={handlePagoChange}
              placeholder={t.phTelCobro}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblBanco}</label>
            <input
              type="text"
              name="bancoNombre"
              value={datosPago.bancoNombre}
              onChange={handlePagoChange}
              placeholder={t.phBanco}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblTipoCuenta}</label>
            <input
              type="text"
              name="bancoTipoCuenta"
              value={datosPago.bancoTipoCuenta}
              onChange={handlePagoChange}
              placeholder={t.phTipoCuenta}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblNumCuenta}</label>
            <input
              type="text"
              name="bancoNumero"
              value={datosPago.bancoNumero}
              onChange={handlePagoChange}
              placeholder={t.phNumCuenta}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblTitular}</label>
            <input
              type="text"
              name="bancoTitular"
              value={datosPago.bancoTitular}
              onChange={handlePagoChange}
              placeholder={t.phTitular}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblZelle}</label>
            <input
              type="text"
              name="zelleEmail"
              value={datosPago.zelleEmail}
              onChange={handlePagoChange}
              placeholder={t.phZelle}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>{t.lblPaypal}</label>
            <input
              type="text"
              name="paypalLink"
              value={datosPago.paypalLink}
              onChange={handlePagoChange}
              placeholder={t.phPaypal}
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>{t.lblNotas}</label>
          <textarea
            name="instrucciones"
            rows={2}
            value={datosPago.instrucciones}
            onChange={handlePagoChange}
            placeholder={t.phNotas}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.25rem' }}>
          <button
            type="submit"
            className="gi-btn-primary"
            style={{ padding: '0.72rem 1.25rem', fontSize: '0.92rem' }}
          >
            {t.btnGuardarPago}
          </button>

          {guardado && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#166534',
                background: '#dcfce7',
                border: '1px solid #86efac',
                padding: '0.45rem 0.8rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 700
              }}
            >
              <IconCheck size={16} />
              <span>{t.guardadoOk}</span>
            </span>
          )}
        </div>
      </form>

      {/* APARIENCIA Y PLANTILLA BASE */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderLeft: '4px solid var(--secondary)',
          borderRadius: 'var(--radius-card)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-tactile)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ maxWidth: '480px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {t.temaTag}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginTop: '0.2rem' }}>
            {nombreTema}
          </div>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {t.temaDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/entorno')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: 'var(--bg-surface-alt)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-strong)',
            padding: '0.65rem 1rem',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <IconGrid size={16} />
          <span>{t.btnCambiarTema}</span>
        </button>
      </div>

      {/* ZONA DE BAJA */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid #fca5a5',
          borderLeft: '4px solid #b91c1c',
          borderRadius: 'var(--radius-card)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-tactile)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b91c1c', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          <IconAlert size={19} />
          <span>{t.bajaTitulo}</span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 0 1.25rem 0', lineHeight: 1.5 }}>
          {t.bajaDesc}
        </p>

        <button
          type="button"
          onClick={eliminarCuenta}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: '#b91c1c',
            color: '#fff',
            border: 'none',
            padding: '0.7rem 1.15rem',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <IconTrash size={16} />
          <span>{t.btnBaja}</span>
        </button>
      </div>
    </div>
  );
}