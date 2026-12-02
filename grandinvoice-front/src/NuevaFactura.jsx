import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TIPOS_DOCUMENTO = [
  { id: 'factura', label: '📄 Factura (Invoice)', prefix: 'FAC' },
  { id: 'cotizacion', label: '📋 Cotización / Estimado (Quote)', prefix: 'COT' },
  { id: 'recibo', label: '🧾 Recibo de Pago (Receipt)', prefix: 'REC' },
  { id: 'guia_entrega', label: '🚚 Guía de Entrega (Delivery Note)', prefix: 'GUI' },
  { id: 'nota_credito', label: '💳 Nota de Crédito (Credit Memo)', prefix: 'NC' }
];

export default function NuevaFactura() {
  const navigate = useNavigate();
  
  // ESTADO DEL TIPO DE DOCUMENTO (MULTIDOCUMENTO)
  const [tipoDocumento, setTipoDocumento] = useState('factura');

  const [clientes, setClientes] = useState([]);
  const [productosInventario, setProductosInventario] = useState([]);
  
  const [clienteId, setClienteId] = useState('');
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  
  const [numeroFactura, setNumeroFactura] = useState(`FAC-${Math.floor(1000 + Math.random() * 9000)}`);
  
  // ESTADOS DE IMPUESTOS (Se cargan dinámicamente de la BD)
  const [impuestoNombre, setImpuestoNombre] = useState('IVA');
  const [impuestoPorcentaje, setImpuestoPorcentaje] = useState(15);
  const [retencionPorcentaje, setRetencionPorcentaje] = useState(0);
  const [guardarComoPredeterminado, setGuardarComoPredeterminado] = useState(false);

  // DETALLES Y PRODUCTOS
  const [detalles, setDetalles] = useState([
    { id: Date.now(), producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }
  ]);

  const [cargando, setCargando] = useState(false);

  // Cambiar tipo de documento y actualizar prefijo del folio
  const manejarCambioTipoDocumento = (nuevoTipo, prefijo) => {
    setTipoDocumento(nuevoTipo);
    const numAleatorio = Math.floor(1000 + Math.random() * 9000);
    setNumeroFactura(`${prefijo}-${numAleatorio}`);
  };

  // Cargar datos iniciales (Clientes, Productos e Impuesto Predeterminado)
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        // 1. Cargar Clientes
        const resClientes = await fetch('http://localhost:5000/api/clientes', { headers });
        const dataClientes = await resClientes.json();
        if (resClientes.ok && dataClientes.status === 'success') {
          setClientes(dataClientes.data);
        }

        // 2. Cargar Inventario
        const resProductos = await fetch('http://localhost:5000/api/productos', { headers });
        const dataProductos = await resProductos.json();
        if (resProductos.ok && dataProductos.status === 'success') {
          setProductosInventario(dataProductos.data || []);
        }

        // 3. Cargar Impuesto Guardado del Usuario
        const resConfig = await fetch('http://localhost:5000/api/usuarios/configuracion-fiscal', { headers });
        const dataConfig = await resConfig.json();
        if (resConfig.ok && dataConfig.status === 'success' && dataConfig.data) {
          if (dataConfig.data.impuesto_nombre) setImpuestoNombre(dataConfig.data.impuesto_nombre);
          if (dataConfig.data.impuesto_porcentaje !== undefined) setImpuestoPorcentaje(dataConfig.data.impuesto_porcentaje);
          if (dataConfig.data.retencion_porcentaje !== undefined) setRetencionPorcentaje(dataConfig.data.retencion_porcentaje);
        }
      } catch (err) {
        console.error('Error al cargar datos de inicio:', err);
      }
    };
    cargarDatosIniciales();
  }, []);

  const manejarCambioCliente = (e) => {
    const id = e.target.value;
    setClienteId(id);
    const cli = clientes.find(c => c.id.toString() === id.toString());
    setClienteSeleccionado(cli || null);
  };

  const agregarFila = () => {
    setDetalles([...detalles, { id: Date.now(), producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }]);
  };

  const eliminarFila = (id) => {
    if (detalles.length > 1) {
      setDetalles(detalles.filter(item => item.id !== id));
    }
  };

  const seleccionarProductoInventario = (idFila, productoId) => {
    const prodEncontrado = productosInventario.find(p => p.id.toString() === productoId.toString());
    
    setDetalles(detalles.map(item => {
      if (item.id === idFila) {
        if (prodEncontrado) {
          return {
            ...item,
            producto_id: prodEncontrado.id,
            descripcion: prodEncontrado.nombre || prodEncontrado.descripcion || '',
            precio_unitario: prodEncontrado.precio || prodEncontrado.precio_unitario || 0
          };
        }
        return { ...item, producto_id: '' };
      }
      return item;
    }));
  };

  const actualizarFila = (id, campo, valor) => {
    setDetalles(detalles.map(item => {
      if (item.id === id) {
        return { ...item, [campo]: valor };
      }
      return item;
    }));
  };

  // CÁLCULOS MATEMÁTICOS
  const subtotal = detalles.reduce((acc, item) => {
    const cant = Number(item.cantidad) || 0;
    const precio = Number(item.precio_unitario) || 0;
    return acc + (cant * precio);
  }, 0);

  const porcImp = Number(impuestoPorcentaje) || 0;
  const porcRet = Number(retencionPorcentaje) || 0;

  const montoImpuesto = subtotal * (porcImp / 100);
  const montoRetencion = subtotal * (porcRet / 100);
  const totalFinal = subtotal + montoImpuesto - montoRetencion;

  const guardarFactura = async (e) => {
    e.preventDefault();
    if (!clienteSeleccionado) {
      alert('Por favor selecciona un cliente antes de emitir el documento.');
      return;
    }

    setCargando(true);
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      // Guardar configuración fiscal si fue activada
      if (guardarComoPredeterminado) {
        await fetch('http://localhost:5000/api/usuarios/configuracion-fiscal', {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            impuesto_nombre: impuestoNombre,
            impuesto_porcentaje: porcImp,
            retencion_porcentaje: porcRet
          })
        });
      }

      const payload = {
        tipo_documento: tipoDocumento,
        numero_factura: numeroFactura,
        cliente_id: clienteSeleccionado.id,
        cliente_nombre: clienteSeleccionado.nombre,
        cliente_email: clienteSeleccionado.email,
        cliente_telefono: clienteSeleccionado.telefono,
        cliente_direccion: clienteSeleccionado.direccion,
        impuesto_nombre: impuestoNombre,
        impuesto_porcentaje: porcImp,
        retencion_porcentaje: porcRet,
        detalles: detalles.map(d => ({
          descripcion: d.descripcion,
          cantidad: Number(d.cantidad),
          precio_unitario: Number(d.precio_unitario)
        }))
      };

      const res = await fetch('http://localhost:5000/api/facturas', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        const docLabel = TIPOS_DOCUMENTO.find(d => d.id === tipoDocumento)?.label.split(' ')[1] || 'Documento';
        alert(`¡${docLabel} emitido/a exitosamente!`);
        navigate(`/factura/${data.facturaId}`);
      } else {
        alert(`Error de Servidor: ${data.detalles_error || data.message}`);
      }
    } catch (err) {
      console.error('Error al emitir documento:', err);
      alert('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  const docActualObj = TIPOS_DOCUMENTO.find(d => d.id === tipoDocumento);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#0a0915', minHeight: '100vh', color: '#ecf0f1', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: '950px', margin: '0 auto', background: '#16152b', padding: '30px', borderRadius: '12px', border: '1px solid #00f0ff33', boxShadow: '0 10px 30px rgba(0,240,255,0.1)' }}>
        
        {/* BARRA SUPERIOR DE SELECCIÓN DE TIPO DE DOCUMENTO */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #2d2b52' }}>
          {TIPOS_DOCUMENTO.map((doc) => {
            const activo = tipoDocumento === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => manejarCambioTipoDocumento(doc.id, doc.prefix)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '20px',
                  border: activo ? '1px solid #00f0ff' : '1px solid #2d2b52',
                  background: activo ? 'rgba(0, 240, 255, 0.15)' : '#0a0915',
                  color: activo ? '#00f0ff' : '#8f94fb',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  boxShadow: activo ? '0 0 10px rgba(0,240,255,0.3)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {doc.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h2 style={{ margin: 0, color: '#00f0ff', letterSpacing: '1px' }}>
            {docActualObj?.label.toUpperCase() || 'EMITIR DOCUMENTO'}
          </h2>
          <button onClick={() => navigate('/')} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #ff007f', color: '#ff007f', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Cancelar
          </button>
        </div>

        <form onSubmit={guardarFactura}>
          
          {/* CLIENTE Y NÚMERO */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#8f94fb' }}>FOLIO / NÚMERO</label>
              <input 
                type="text" 
                value={numeroFactura} 
                onChange={(e) => setNumeroFactura(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', background: '#0a0915', border: '1px solid #2d2b52', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: '#8f94fb' }}>SELECCIONAR CLIENTE</label>
              <select 
                value={clienteId} 
                onChange={manejarCambioCliente} 
                required
                style={{ width: '100%', padding: '10px', background: '#0a0915', border: '1px solid #2d2b52', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }}
              >
                <option value="">-- Selecciona un cliente --</option>
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} ({c.email || 'Sin email'})</option>
                ))}
              </select>
            </div>
          </div>

          {/* TABLA DE ARTÍCULOS */}
          <h4 style={{ color: '#ff007f', marginBottom: '10px', letterSpacing: '1px' }}>ARTÍCULOS / SERVICIOS</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
            <thead>
              <tr style={{ background: '#0a0915', color: '#8f94fb', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '10px', textAlign: 'left', width: '220px' }}>Cargar de Inventario</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Descripción / Detalle</th>
                <th style={{ padding: '10px', textAlign: 'center', width: '80px' }}>Cant.</th>
                <th style={{ padding: '10px', textAlign: 'right', width: '110px' }}>Precio ($)</th>
                <th style={{ padding: '10px', textAlign: 'right', width: '110px' }}>Subtotal</th>
                <th style={{ padding: '10px', width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {detalles.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #2d2b52' }}>
                  <td style={{ padding: '8px' }}>
                    <select
                      value={item.producto_id || ''}
                      onChange={(e) => seleccionarProductoInventario(item.id, e.target.value)}
                      style={{ width: '100%', padding: '8px', background: '#0a0915', border: '1px solid #2d2b52', color: '#00f0ff', borderRadius: '4px', boxSizing: 'border-box', fontSize: '0.85rem' }}
                    >
                      <option value="">-- Libres --</option>
                      {productosInventario.map(p => (
                        <option key={p.id} value={p.id}>{p.nombre || p.descripcion}</option>
                      ))}
                    </select>
                  </td>

                  <td style={{ padding: '8px' }}>
                    <input 
                      type="text"
                      placeholder="Descripción del ítem..."
                      value={item.descripcion}
                      onChange={(e) => actualizarFila(item.id, 'descripcion', e.target.value)}
                      required
                      style={{ width: '100%', padding: '8px', background: '#0a0915', border: '1px solid #2d2b52', color: '#fff', borderRadius: '4px', boxSizing: 'border-box' }}
                    />
                  </td>

                  <td style={{ padding: '8px' }}>
                    <input 
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => actualizarFila(item.id, 'cantidad', e.target.value)}
                      required
                      style={{ width: '100%', padding: '8px', background: '#0a0915', border: '1px solid #2d2b52', color: '#fff', borderRadius: '4px', textAlign: 'center', boxSizing: 'border-box' }}
                    />
                  </td>

                  <td style={{ padding: '8px' }}>
                    <input 
                      type="number"
                      step="0.01"
                      value={item.precio_unitario}
                      onChange={(e) => actualizarFila(item.id, 'precio_unitario', e.target.value)}
                      required
                      style={{ width: '100%', padding: '8px', background: '#0a0915', border: '1px solid #2d2b52', color: '#fff', borderRadius: '4px', textAlign: 'right', boxSizing: 'border-box' }}
                    />
                  </td>

                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: '#00f0ff' }}>
                    ${((Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0)).toFixed(2)}
                  </td>

                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button 
                      type="button" 
                      onClick={() => eliminarFila(item.id)}
                      style={{ background: 'transparent', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '1.1rem' }}
                    >
                      ✖
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button 
            type="button" 
            onClick={agregarFila}
            style={{ padding: '8px 16px', background: '#2d2b52', color: '#00f0ff', border: '1px solid #00f0ff', borderRadius: '6px', cursor: 'pointer', marginBottom: '30px', fontWeight: 'bold' }}
          >
            ➕ Agregar Otro Ítem
          </button>

          {/* CONFIGURACIÓN FISCAL CON CASILLA DE GUARDADO PREDETERMINADO */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', borderTop: '1px solid #2d2b52', paddingTop: '20px' }}>
            
            <div style={{ background: '#0a0915', padding: '18px', borderRadius: '8px', border: '1px solid #2d2b52' }}>
              <h5 style={{ margin: '0 0 12px 0', color: '#8f94fb', textTransform: 'uppercase', letterSpacing: '1px' }}>🌐 Impuestos por País / Estado</h5>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#a0a0a0', marginBottom: '4px' }}>Nombre del Impuesto</label>
                  <input 
                    type="text"
                    value={impuestoNombre}
                    onChange={(e) => setImpuestoNombre(e.target.value)}
                    placeholder="Ej. Sales Tax, IVA"
                    style={{ width: '100%', padding: '8px', background: '#16152b', border: '1px solid #2d2b52', color: '#fff', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#a0a0a0', marginBottom: '4px' }}>Porcentaje (%) Libre</label>
                  <input 
                    type="number"
                    step="0.001"
                    min="0"
                    max="100"
                    value={impuestoPorcentaje}
                    onChange={(e) => setImpuestoPorcentaje(e.target.value)}
                    placeholder="Ej. 6.625"
                    style={{ width: '100%', padding: '8px', background: '#16152b', border: '1px solid #00f0ff', color: '#00f0ff', borderRadius: '4px', boxSizing: 'border-box', fontWeight: 'bold' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#a0a0a0', marginBottom: '4px' }}>Retención en la Fuente (%)</label>
                <input 
                  type="number"
                  step="0.01"
                  value={retencionPorcentaje}
                  onChange={(e) => setRetencionPorcentaje(e.target.value)}
                  placeholder="0.00"
                  style={{ width: '100%', padding: '8px', background: '#16152b', border: '1px solid #2d2b52', color: '#fff', borderRadius: '4px', boxSizing: 'border-box' }}
                />
              </div>

              {/* OPCIÓN PARA GUARDAR COMO PREDETERMINADO */}
              <div style={{ marginTop: '15px', paddingTop: '10px', borderTop: '1px stroke #2d2b52' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: '#00f0ff' }}>
                  <input 
                    type="checkbox"
                    checked={guardarComoPredeterminado}
                    onChange={(e) => setGuardarComoPredeterminado(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  💾 Guardar esta tasa como mi predeterminada
                </label>
              </div>
            </div>

            {/* TOTALES EN VIVO */}
            <div style={{ background: '#0a0915', padding: '20px', borderRadius: '8px', border: '1px solid #00f0ff55', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#a0a0a0' }}>
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>

                {porcImp > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#00f0ff' }}>
                    <span>{impuestoNombre || 'Impuesto'} ({porcImp}%):</span>
                    <span>+${montoImpuesto.toFixed(2)}</span>
                  </div>
                )}

                {porcRet > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#ff007f' }}>
                    <span>Retención ({porcRet}%):</span>
                    <span>-${montoRetencion.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 'bold', color: '#fff', borderTop: '2px solid #2d2b52', paddingTop: '12px', marginTop: '10px' }}>
                <span>TOTAL:</span>
                <span style={{ color: '#00f0ff' }}>${totalFinal.toFixed(2)}</span>
              </div>
            </div>

          </div>

          <button 
            type="submit" 
            disabled={cargando}
            style={{ width: '100%', marginTop: '30px', padding: '15px', background: 'linear-gradient(90deg, #00f0ff, #ff007f)', border: 'none', color: '#fff', fontWeight: 'bold', fontSize: '1.1rem', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(255,0,127,0.4)', textTransform: 'uppercase' }}
          >
            {cargando ? 'Procesando comprobante...' : `🚀 Emitir y Guardar ${docActualObj?.label.split(' ')[1] || 'Documento'}`}
          </button>

        </form>
      </div>
    </div>
  );
}