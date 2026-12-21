import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconPlus, IconEdit, IconTrash, IconMail, IconPhone } from './Iconos';

export default function Dashboard() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [clienteEditando, setClienteEditando] = useState(null);
  const navigate = useNavigate();

  const cargarClientes = async () => {
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/clientes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await respuesta.json();

      if (respuesta.ok && data.status === 'success') {
        setClientes(data.data);
      }
    } catch (error) {
      console.error('Error de conexión al cargar el tablero:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  const eliminarCliente = async (id, nombre) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar permanentemente a "${nombre}"?\nEsta acción no se puede deshacer.`
    );
    if (!confirmar) return;

    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/clientes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await respuesta.json();

      if (respuesta.ok && data.status === 'success') {
        setClientes(clientes.filter((cliente) => cliente.id !== id));
      } else {
        alert('Error al eliminar: ' + data.message);
      }
    } catch (error) {
      console.error('Error al intentar eliminar:', error);
      alert('Hubo un problema al conectar con el servidor.');
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch(`http://localhost:5000/api/clientes/${clienteEditando.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(clienteEditando)
      });
      const data = await respuesta.json();

      if (respuesta.ok && data.status === 'success') {
        setClienteEditando(null);
        cargarClientes();
      } else {
        alert('Error al actualizar: ' + data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión con el servidor.');
    }
  };

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      {/* CABECERA LIMPIA: UN SOLO BOTÓN DE ACCIÓN */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.75rem',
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
            Directorio de Clientes
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            {clientes.length} {clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'} en tu cartera
          </p>
        </div>

        <button
          onClick={() => navigate('/clientes/nuevo')}
          className="gi-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <IconPlus size={17} />
          <span>Nuevo Cliente</span>
        </button>
      </div>

      {/* GRID DE CLIENTES */}
      {cargando ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Cargando directorio...
        </div>
      ) : clientes.length === 0 ? (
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
            Tu directorio está vacío
          </h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 1.25rem 0' }}>
            Registra tu primer cliente para empezar a emitir documentos.
          </p>
          <button
            onClick={() => navigate('/clientes/nuevo')}
            className="gi-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <IconPlus size={17} />
            <span>Registrar Primer Cliente</span>
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
          {clientes.map((cliente) => (
            <div
              key={cliente.id}
              style={{
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-card)',
                padding: '1.35rem',
                boxShadow: 'var(--shadow-tactile)',
                border: '1px solid var(--border-color)',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1rem' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      background: 'var(--secondary)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}
                  >
                    {cliente.nombre ? cliente.nombre.charAt(0).toUpperCase() : 'C'}
                  </div>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: 'var(--font-display)',
                      color: 'var(--text-main)',
                      fontSize: '1.15rem',
                      lineHeight: 1.25
                    }}
                  >
                    {cliente.nombre}
                  </h3>
                </div>

                <div
                  style={{
                    background: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-color)',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    marginBottom: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem'
                  }}
                >
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <IconMail size={15} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cliente.email || 'Sin correo'}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-mono)' }}>
                    <IconPhone size={15} />
                    <span>{cliente.telefono || 'Sin teléfono'}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <button
                  onClick={() => setClienteEditando(cliente)}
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
                  onClick={() => eliminarCliente(cliente.id, cliente.nombre)}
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
          ))}
        </div>
      )}

      {/* MODAL DE EDICIÓN */}
      {clienteEditando && (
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
              maxWidth: '440px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
            }}
          >
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: '1.25rem' }}>
              Editar Cliente
            </h3>

            <form onSubmit={guardarCambios} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.35rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  NOMBRE O EMPRESA
                </label>
                <input
                  type="text"
                  value={clienteEditando.nombre}
                  onChange={(e) => setClienteEditando({ ...clienteEditando, nombre: e.target.value })}
                  required
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-alt)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.35rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  CORREO ELECTRÓNICO
                </label>
                <input
                  type="email"
                  value={clienteEditando.email}
                  onChange={(e) => setClienteEditando({ ...clienteEditando, email: e.target.value })}
                  required
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-alt)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.35rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  TELÉFONO
                </label>
                <input
                  type="text"
                  value={clienteEditando.telefono}
                  onChange={(e) => setClienteEditando({ ...clienteEditando, telefono: e.target.value })}
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-alt)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="gi-btn-primary" style={{ flex: 1 }}>
                  Guardar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => setClienteEditando(null)}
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