import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconBriefcase, IconMail, IconAlert, IconCheck } from './Iconos';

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

const IconPhone = () => (
  <svg {...sProps(16)}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export default function NuevoCliente() {
  const navigate = useNavigate();
  const [cliente, setCliente] = useState({ nombre: '', email: '', telefono: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const guardarCliente = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);

    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/clientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nombre: cliente.nombre.trim(),
          email: cliente.email.trim(),
          telefono: cliente.telefono.trim()
        })
      });

      const data = await respuesta.json().catch(() => ({}));

      if (respuesta.ok) {
        navigate('/');
      } else {
        setError(data.message || 'No se pudo registrar el cliente. Verifica los datos.');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Error de conexión con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: '0.4rem'
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem 0.85rem 0.75rem 2.5rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface-alt)',
    color: 'var(--text-main)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      {/* CABECERA */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--accent)',
            marginBottom: '0.35rem'
          }}
        >
          Directorio Comercial
        </div>
        <h1
          style={{
            margin: '0 0 0.3rem 0',
            fontFamily: 'var(--font-display)',
            fontSize: '1.85rem',
            letterSpacing: '-0.02em',
            color: 'var(--text-main)'
          }}
        >
          Registrar Nuevo Cliente
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Agrega una empresa o contacto para emitirle facturas, cotizaciones y recibos.
        </p>
      </div>

      {/* TARJETA DE FORMULARIO */}
      <div
        style={{
          background: 'var(--bg-surface)',
          padding: '1.85rem',
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-tactile)',
          border: '1px solid var(--border-color)',
          borderTop: '4px solid var(--accent)'
        }}
      >
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#991b1b',
              padding: '0.75rem 0.9rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '1.25rem'
            }}
          >
            <IconAlert size={17} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={guardarCliente} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <label style={labelStyle}>Nombre de la Empresa o Cliente</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                <IconBriefcase size={16} />
              </span>
              <input
                required
                type="text"
                placeholder="Ej. Distribuidora Industrial S.A."
                value={cliente.nombre}
                onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Correo Electrónico</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                <IconMail size={16} />
              </span>
              <input
                required
                type="email"
                placeholder="facturacion@cliente.com"
                value={cliente.email}
                onChange={(e) => setCliente({ ...cliente, email: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Teléfono de Contacto</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                <IconPhone />
              </span>
              <input
                required
                type="text"
                placeholder="+1 000 000 0000"
                value={cliente.telefono}
                onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
                style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={guardando}
              className="gi-btn-primary"
              style={{
                flex: '1 1 180px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.85rem 1.2rem'
              }}
            >
              <IconCheck size={16} />
              <span>{guardando ? 'Guardando...' : 'Guardar Cliente'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              style={{
                flex: '1 1 140px',
                background: 'var(--bg-surface-alt)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-strong)',
                padding: '0.85rem 1.2rem',
                borderRadius: 'var(--radius-btn)',
                fontFamily: 'var(--font-body)',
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
  );
}