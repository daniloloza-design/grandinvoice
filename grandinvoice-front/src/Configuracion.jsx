import { useNavigate } from 'react-router-dom';
import { IconAlert, IconTrash, IconGrid } from './Iconos';

export default function Configuracion() {
  const navigate = useNavigate();
  const nombreEntorno = localStorage.getItem('gi_entorno_nombre') || 'Entorno Estándar';

  const eliminarCuenta = async () => {
    if (
      !window.confirm(
        '¿Estás COMPLETAMENTE seguro de dar de baja tu cuenta? Esta acción borrará todos tus datos y no se puede deshacer.'
      )
    ) {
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
        alert('Tu cuenta ha sido eliminada correctamente.');
        localStorage.clear();
        window.location.href = '/login';
      } else {
        alert(data.message || 'Error al eliminar la cuenta');
      }
    } catch {
      alert('Error al conectar con el servidor');
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0 0 0.35rem 0' }}>
          Configuración de Cuenta
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>
          Administra el ecosistema activo de tu empresa y los ajustes de seguridad.
        </p>
      </div>

      {/* ECOSISTEMA ACTIVO */}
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
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Ecosistema de Negocio Activo
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginTop: '0.25rem' }}>
            {nombreEntorno}
          </div>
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
          <span>Cambiar Ecosistema</span>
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
          <span>Zona de Baja Definitiva</span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 0 1.25rem 0', lineHeight: 1.5 }}>
          Esta acción eliminará permanentemente tu empresa, cartera de clientes, catálogo, documentos emitidos e historial asociado.
        </p>

        <button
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
          <span>Eliminar Cuenta Definitivamente</span>
        </button>
      </div>
    </div>
  );
}