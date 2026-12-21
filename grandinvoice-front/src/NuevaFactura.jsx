import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TIPOS_DOCUMENTO = [
  { id: 'factura', prefijo: 'FAC', icono: '📄', etiqueta: 'Factura', sub: 'Invoice' },
  { id: 'cotizacion', prefijo: 'COT', icono: '📋', etiqueta: 'Cotización / Estimado', sub: 'Quote' },
  { id: 'recibo', prefijo: 'REC', icono: '🧾', etiqueta: 'Recibo de Pago', sub: 'Receipt' },
  { id: 'guia_entrega', prefijo: 'GUI', icono: '🚚', etiqueta: 'Guía de Entrega', sub: 'Delivery Note' },
  { id: 'nota_credito', prefijo: 'NC', icono: '💳', etiqueta: 'Nota de Crédito', sub: 'Credit Memo' }
];

const generarFolio = (prefijo) => `${prefijo}-${Math.floor(1000 + Math.random() * 9000)}`;

export default function NuevaFactura() {
  const navigate = useNavigate();

  const [tipoDocumento, setTipoDocumento] = useState('factura');
  const [numeroFactura, setNumeroFactura] = useState(() => generarFolio('FAC'));
  const [clienteId, setClienteId] = useState('');
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);

  const [detalles, setDetalles] = useState([
    { producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }
  ]);

  const [impuestoNombre, setImpuestoNombre] = useState('IVA');
  const [impuestoPorcentaje, setImpuestoPorcentaje] = useState(0);
  const [retencionPorcentaje, setRetencionPorcentaje] = useState(0);

  const [guardando, setGuardando] = useState(false);
  const [guardandoFiscal, setGuardandoFiscal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    const cargarDatosIniciales = async () => {
      try {
        const [resClientes, resProductos, resFiscal] = await Promise.all([
          fetch('http://localhost:5000/api/clientes', { headers }),
          fetch('http://localhost:5000/api/productos', { headers }),
          fetch('http://localhost:5000/api/usuarios/configuracion-fiscal', { headers })
        ]);

        const dataClientes = await resClientes.json();
        if (resClientes.ok && dataClientes.status === 'success') {
          setClientes(dataClientes.data || []);
        }

        const dataProductos = await resProductos.json();
        if (resProductos.ok && dataProductos.status === 'success') {
          setProductos(dataProductos.data || []);
        }

        const dataFiscal = await resFiscal.json();
        if (resFiscal.ok && dataFiscal.status === 'success' && dataFiscal.data) {
          setImpuestoNombre(dataFiscal.data.impuesto_nombre || 'IVA');
          setImpuestoPorcentaje(Number(dataFiscal.data.impuesto_porcentaje) || 0);
          setRetencionPorcentaje(Number(dataFiscal.data.retencion_porcentaje) || 0);
        }
      } catch (error) {
        console.error('Error cargando datos del formulario:', error);
      }
    };

    cargarDatosIniciales();
  }, []);

  const cambiarTipoDocumento = (nuevoTipo) => {
    setTipoDocumento(nuevoTipo.id);
    setNumeroFactura((actual) => {
      const partes = actual.split('-');
      const sufijo = partes.length > 1 ? partes[1] : Math.floor(1000 + Math.random() * 9000);
      return `${nuevoTipo.prefijo}-${sufijo}`;
    });
  };

  const seleccionarProductoFila = (index, prodId) => {
    const nuevos = [...detalles];
    if (!prodId) {
      nuevos[index].producto_id = '';
      setDetalles(nuevos);
      return;
    }

    const encontrado = productos.find((p) => String(p.id) === String(prodId));
    if (encontrado) {
      nuevos[index] = {
        ...nuevos[index],
        producto_id: encontrado.id,
        descripcion: encontrado.nombre,
        precio_unitario: Number(encontrado.precio) || 0
      };
      setDetalles(nuevos);
    }
  };

  const actualizarFila = (index, campo, valor) => {
    const nuevos = [...detalles];
    nuevos[index][campo] = valor;
    setDetalles(nuevos);
  };

  const agregarFila = () => {
    setDetalles([
      ...detalles,
      { producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }
    ]);
  };

  const eliminarFila = (index) => {
    if (detalles.length === 1) {
      setDetalles([{ producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }]);
      return;
    }
    setDetalles(detalles.filter((_, i) => i !== index));
  };

  const guardarImpuestoPredeterminado = async () => {
    setGuardandoFiscal(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/usuarios/configuracion-fiscal', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          impuesto_nombre: impuestoNombre,
          impuesto_porcentaje: Number(impuestoPorcentaje) || 0,
          retencion_porcentaje: Number(retencionPorcentaje) || 0
        })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        alert('Configuración fiscal guardada como predeterminada.');
      } else {
        alert(data.message || 'No se pudo guardar la configuración.');
      }
    } catch (error) {
      console.error(error);
      alert('Error de conexión con el servidor.');
    } finally {
      setGuardandoFiscal(false);
    }
  };

  // Cálculos financieros en tiempo real
  const subtotal = detalles.reduce((acc, item) => {
    return acc + (Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0);
  }, 0);

  const montoImpuesto = subtotal * ((Number(impuestoPorcentaje) || 0) / 100);
  const montoRetencion = subtotal * ((Number(retencionPorcentaje) || 0) / 100);
  const totalNeto = subtotal + montoImpuesto - montoRetencion;

  const emitirComprobante = async (e) => {
    e.preventDefault();

    if (!clienteId) {
      alert('Por favor selecciona un cliente antes de emitir el documento.');
      return;
    }

    const itemsValidos = detalles.filter((d) => (d.descripcion || '').trim() !== '');
    if (itemsValidos.length === 0) {
      alert('Agrega al menos un artículo o servicio con descripción.');
      return;
    }

    const clienteObj = clientes.find((c) => String(c.id) === String(clienteId)) || {};

    setGuardando(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/facturas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tipo_documento: tipoDocumento,
          numero_factura: numeroFactura.trim(),
          cliente_id: clienteObj.id || clienteId,
          cliente_nombre: clienteObj.nombre || '',
          cliente_email: clienteObj.email || '',
          cliente_telefono: clienteObj.telefono || '',
          cliente_direccion: clienteObj.direccion || '',
          detalles: itemsValidos.map((item) => ({
            descripcion: item.descripcion.trim(),
            cantidad: Number(item.cantidad) || 1,
            precio_unitario: Number(item.precio_unitario) || 0
          })),
          impuesto_nombre: impuestoNombre.trim() || 'IVA',
          impuesto_porcentaje: Number(impuestoPorcentaje) || 0,
          retencion_porcentaje: Number(retencionPorcentaje) || 0
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        if (data.facturaId) {
          navigate(`/factura/${data.facturaId}`);
        } else {
          navigate('/facturas/historial');
        }
      } else {
        alert('Error al emitir: ' + (data.message || 'Verifica los datos'));
      }
    } catch (error) {
      console.error('Error al guardar documento:', error);
      alert('Error de conexión con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const docActual = TIPOS_DOCUMENTO.find((t) => t.id === tipoDocumento) || TIPOS_DOCUMENTO[0];

  const inputStyle = {
    width: '100%',
    padding: '0.68rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface)',
    color: 'var(--text-main)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.92rem',
    outline: 'none'
  };

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.73rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
    marginBottom: '0.4rem'
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* HOJA PRINCIPAL DE TRABAJO */}
      <form
        onSubmit={emitirComprobante}
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderTop: '4px solid var(--accent)',
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-tactile)',
          padding: '1.75rem'
        }}
      >
        {/* SELECTOR DE TIPO DE DOCUMENTO */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
          {TIPOS_DOCUMENTO.map((doc) => {
            const activo = tipoDocumento === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => cambiarTipoDocumento(doc)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.55rem 0.95rem',
                  borderRadius: '999px',
                  border: activo ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                  background: activo ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: activo ? 'var(--accent)' : 'var(--text-main)',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease'
                }}
              >
                <span>{doc.icono}</span>
                <span>
                  {doc.etiqueta} ({doc.sub})
                </span>
              </button>
            );
          })}
        </div>

        {/* ENCABEZADO DEL DOCUMENTO */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'var(--accent-soft)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem'
              }}
            >
              {docActual.icono}
            </div>
            <div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.45rem', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                {docActual.etiqueta.toUpperCase()} ({docActual.sub.toUpperCase()})
              </h2>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Completa los datos del receptor y las líneas del comprobante
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/facturas/historial')}
            style={{
              background: 'var(--bg-surface-alt)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-strong)',
              padding: '0.55rem 1rem',
              borderRadius: 'var(--radius-btn)',
              fontWeight: 600,
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            Cancelar
          </button>
        </div>

        {/* FOLIO Y CLIENTE */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
          <div>
            <label style={labelStyle}>Folio / Número</label>
            <input
              type="text"
              value={numeroFactura}
              onChange={(e) => setNumeroFactura(e.target.value)}
              required
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}
            />
          </div>

          <div>
            <label style={labelStyle}>Seleccionar Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              required
              style={inputStyle}
            >
              <option value="">-- Selecciona un cliente --</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.email ? `(${c.email})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TABLA DE ARTÍCULOS / SERVICIOS */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ ...labelStyle, marginBottom: 0, color: 'var(--accent)' }}>
              Artículos / Servicios
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {detalles.length} {detalles.length === 1 ? 'línea' : 'líneas'}
            </span>
          </div>

          <div
            style={{
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '0.9rem',
              overflowX: 'auto'
            }}
          >
            <div style={{ minWidth: '720px' }}>
              {/* CABECERAS DE COLUMNAS */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '190px 1fr 85px 115px 105px 38px',
                  gap: '0.65rem',
                  paddingBottom: '0.55rem',
                  borderBottom: '1px solid var(--border-color)',
                  marginBottom: '0.75rem'
                }}
              >
                <span style={{ ...labelStyle, marginBottom: 0 }}>Cargar de Inventario</span>
                <span style={{ ...labelStyle, marginBottom: 0 }}>Descripción / Detalle</span>
                <span style={{ ...labelStyle, marginBottom: 0 }}>Cant.</span>
                <span style={{ ...labelStyle, marginBottom: 0 }}>Precio ($)</span>
                <span style={{ ...labelStyle, marginBottom: 0, textAlign: 'right' }}>Subtotal</span>
                <span />
              </div>

              {/* FILAS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {detalles.map((item, idx) => {
                  const subFila = (Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0);
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '190px 1fr 85px 115px 105px 38px',
                        gap: '0.65rem',
                        alignItems: 'center'
                      }}
                    >
                      <select
                        value={item.producto_id}
                        onChange={(e) => seleccionarProductoFila(idx, e.target.value)}
                        style={inputStyle}
                      >
                        <option value="">-- Ítem libre --</option>
                        {productos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.codigo ? `[${p.codigo}] ` : ''}{p.nombre} (${Number(p.precio || 0).toFixed(2)})
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        placeholder="Descripción del ítem o servicio..."
                        value={item.descripcion}
                        onChange={(e) => actualizarFila(idx, 'descripcion', e.target.value)}
                        required
                        style={inputStyle}
                      />

                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={item.cantidad}
                        onChange={(e) => actualizarFila(idx, 'cantidad', e.target.value)}
                        style={{ ...inputStyle, fontFamily: 'var(--font-mono)', textAlign: 'center' }}
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.precio_unitario}
                        onChange={(e) => actualizarFila(idx, 'precio_unitario', e.target.value)}
                        style={{ ...inputStyle, fontFamily: 'var(--font-mono)', textAlign: 'right' }}
                      />

                      <div
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          textAlign: 'right',
                          color: 'var(--secondary)'
                        }}
                      >
                        ${subFila.toFixed(2)}
                      </div>

                      <button
                        type="button"
                        onClick={() => eliminarFila(idx)}
                        title="Quitar línea"
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-surface)',
                          color: '#b91c1c',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={agregarFila}
              style={{
                marginTop: '0.9rem',
                background: 'var(--bg-surface)',
                color: 'var(--secondary)',
                border: '1px dashed var(--border-strong)',
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              + Agregar Otro Ítem
            </button>
          </div>
        </div>

        {/* BLOQUE INFERIOR: IMPUESTOS Y RESUMEN FINANCIERO */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'stretch' }}>
          {/* CONFIGURACIÓN DE IMPUESTOS */}
          <div
            style={{
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '0.9rem'
            }}
          >
            <div>
              <div style={{ ...labelStyle, color: 'var(--secondary)', marginBottom: '0.85rem' }}>
                🌐 Impuestos por País / Estado
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Nombre Impuesto</label>
                  <input
                    type="text"
                    value={impuestoNombre}
                    onChange={(e) => setImpuestoNombre(e.target.value)}
                    placeholder="IVA / Sales Tax"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Porcentaje (%) Libre</label>
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={impuestoPorcentaje}
                    onChange={(e) => setImpuestoPorcentaje(e.target.value)}
                    style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Retención (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={retencionPorcentaje}
                  onChange={(e) => setRetencionPorcentaje(e.target.value)}
                  style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={guardarImpuestoPredeterminado}
              disabled={guardandoFiscal}
              style={{
                alignSelf: 'flex-start',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-strong)',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {guardandoFiscal ? 'Guardando...' : '💾 Guardar como predeterminado'}
            </button>
          </div>

          {/* RESUMEN DE TOTALES Y BOTÓN EMITIR */}
          <div
            style={{
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1.15rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-main)' }}>
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--secondary)' }}>
                <span>
                  {impuestoNombre || 'Impuesto'} ({Number(impuestoPorcentaje) || 0}%):
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                  +${montoImpuesto.toFixed(2)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b45309' }}>
                <span>Retención ({Number(retencionPorcentaje) || 0}%):</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                  -${montoRetencion.toFixed(2)}
                </span>
              </div>

              <div
                style={{
                  borderTop: '2px solid var(--border-strong)',
                  paddingTop: '0.75rem',
                  marginTop: '0.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline'
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem' }}>
                  TOTAL NETO:
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.55rem', color: 'var(--accent)' }}>
                  ${totalNeto.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="gi-btn-primary"
              style={{ width: '100%', padding: '0.85rem 1.25rem', fontSize: '1rem' }}
            >
              {guardando ? 'Procesando documento...' : `✓ Emitir ${docActual.etiqueta}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}