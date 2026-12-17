const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/.env' }); 

const app = express();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

app.use(cors());
// Límite de 50mb para soportar imágenes en Base64 sin romper la app
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- PUENTE A BANAHOSTING ---
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log('Motor MySQL de Banahosting listo y a la espera.');

// Ruta raíz de verificación
app.get('/', (req, res) => {
    res.send('🚀 Servidor Backend GrandInvoice activo y funcionando correctamente.');
});

// Ruta de prueba
app.get('/api/status', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        res.json({ 
            status: 'success', 
            message: '¡Conexión a Banahosting exitosa leyendo el .env!',
            db_test: rows[0].solution 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'error', message: 'Error conectando a Banahosting' });
    }
});

// --- MIDDLEWARE: Candado de Seguridad (Verificar JWT) ---
const verificarToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ status: 'error', message: 'Acceso denegado. Se requiere un token.' });
    }

    try {
        const token = authHeader.replace('Bearer ', '');
        const verificado = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = verificado; 
        next(); 
    } catch (error) {
        res.status(401).json({ status: 'error', message: 'Token inválido o expirado.' });
    }
};

// ==========================================
// RUTA DE REGISTRO MULTIUSUARIO
// ==========================================
app.post('/api/auth/registro', async (req, res) => {
  const { nombre_empresa, email, password, tipo_empresa } = req.body;

  if (!nombre_empresa || !email || !password) {
    return res.status(400).json({ mensaje: 'Todos los campos obligatorios deben ser completados.' });
  }

  try {
    const [existente] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existente.length > 0) {
      return res.status(400).json({ mensaje: 'El correo electrónico ya está registrado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nombre_empresa, email, password, tipo_empresa) VALUES (?, ?, ?, ?)',
      [nombre_empresa, email, hashedPassword, tipo_empresa || 'general']
    );

    const nuevoUsuarioId = resultado.insertId;

    const token = jwt.sign(
      { id: nuevoUsuarioId, email, nombre_empresa },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(201).json({
      mensaje: 'Registro exitoso',
      token,
      usuario: { id: nuevoUsuarioId, nombre_empresa, email, tipo_empresa }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor al registrar usuario.' });
  }
});

// ==========================================
// RUTAS DE PLANTILLAS VISUALES
// ==========================================
app.post('/api/plantillas', verificarToken, async (req, res) => {
  const { configuracion } = req.body;
  const usuario_id = req.usuario.id;

  try {
    const query = `
      INSERT INTO plantillas (usuario_id, configuracion) 
      VALUES (?, ?) 
      ON DUPLICATE KEY UPDATE configuracion = ?
    `;
    
    const configTexto = JSON.stringify(configuracion);
    await pool.query(query, [usuario_id, configTexto, configTexto]);
    
    res.json({ status: 'success', message: 'Plantilla guardada correctamente' });
  } catch (error) {
    console.error('Error al guardar plantilla:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor' });
  }
});

app.get('/api/plantillas', verificarToken, async (req, res) => {
  const usuario_id = req.usuario.id; 
  try {
    const [rows] = await pool.query('SELECT configuracion FROM plantillas WHERE usuario_id = ?', [usuario_id]);
    
    if (rows.length > 0) {
      res.json({ status: 'success', data: JSON.parse(rows[0].configuracion) });
    } else {
      res.json({ status: 'empty' });
    }
  } catch (error) {
    console.error('Error al cargar plantilla:', error);
    res.status(500).json({ status: 'error', message: 'Error al cargar diseño' });
  }
});

// --- RUTA PROTEGIDA ---
app.get('/api/sistema/privado', verificarToken, (req, res) => {
    res.json({
        status: 'success',
        message: '¡Bienvenido a la zona VIP de GrandInvoice!',
        usuarioAutorizado: req.usuario
    });
});

// --- RUTA: Iniciar Sesión (Login) ---
app.post('/api/usuarios/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const [usuarios] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (usuarios.length === 0) {
            return res.status(401).json({ status: 'error', message: 'Credenciales inválidas' });
        }

        const usuario = usuarios[0];

        const passwordValido = await bcrypt.compare(password, usuario.password);
        if (!passwordValido) {
            return res.status(401).json({ status: 'error', message: 'Credenciales inválidas' });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, nombre_empresa: usuario.nombre_empresa },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            status: 'success',
            message: '¡Inicio de sesión exitoso!',
            token,
            usuario: { id: usuario.id, nombre_empresa: usuario.nombre_empresa, email: usuario.email, tipo_empresa: usuario.tipo_empresa }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ status: 'error', message: 'Error interno del servidor al iniciar sesión' });
    }
});

// --- RUTA: Crear Cliente ---
app.post('/api/clientes', verificarToken, async (req, res) => {
    try {
        const { nombre, email, telefono, direccion } = req.body;
        const usuario_id = req.usuario.id; 

        const [resultado] = await pool.query(
            'INSERT INTO clientes (usuario_id, nombre, email, telefono, direccion) VALUES (?, ?, ?, ?, ?)',
            [usuario_id, nombre, email, telefono, direccion]
        );

        res.status(201).json({
            status: 'success',
            message: '¡Cliente registrado exitosamente en GrandInvoice!',
            clienteId: resultado.insertId
        });

    } catch (error) {
        console.error('Error al registrar cliente:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al guardar el cliente' });
    }
});

// --- RUTA: Obtener Clientes ---
app.get('/api/clientes', verificarToken, async (req, res) => {
    try {
        const usuario_id = req.usuario.id; 

        const [clientes] = await pool.query(
            'SELECT * FROM clientes WHERE usuario_id = ? ORDER BY id DESC',
            [usuario_id]
        );

        res.json({
            status: 'success',
            cantidad: clientes.length,
            data: clientes
        });

    } catch (error) {
        console.error('Error al obtener clientes:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al cargar los clientes' });
    }
});

// --- RUTA: Actualizar Cliente ---
app.put('/api/clientes/:id', verificarToken, async (req, res) => { 
    try {
        const { id } = req.params;
        const { nombre, email, telefono } = req.body;
        const usuario_id = req.usuario.id; 

        const [resultado] = await pool.query(
            'UPDATE clientes SET nombre = ?, email = ?, telefono = ? WHERE id = ? AND usuario_id = ?',
            [nombre, email, telefono, id, usuario_id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ status: 'error', message: 'Cliente no encontrado o acceso denegado' });
        }

        res.json({ status: 'success', message: 'Datos del cliente actualizados' });
    } catch (error) {
        console.error('Error al actualizar cliente:', error);
        res.status(500).json({ status: 'error', message: 'Error en la base de datos al actualizar' });
    }
});

// --- RUTA: Eliminar Cliente ---
app.delete('/api/clientes/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const usuario_id = req.usuario.id; 

        const [resultado] = await pool.query(
            'DELETE FROM clientes WHERE id = ? AND usuario_id = ?',
            [id, usuario_id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ status: 'error', message: 'Cliente no encontrado o acceso denegado' });
        }

        res.json({ status: 'success', message: 'Cliente eliminado correctamente' });
    } catch (error) {
        console.error('Error al eliminar cliente:', error);
        res.status(500).json({ status: 'error', message: 'Error en la base de datos al eliminar' });
    }
});

// ==========================================
// RUTA: CREAR FACTURA / MULTIDOCUMENTO
// ==========================================
app.post('/api/facturas', verificarToken, async (req, res) => {
  const { 
    tipo_documento,
    numero_factura, 
    cliente_id, 
    cliente_nombre, 
    cliente_email, 
    cliente_telefono, 
    cliente_direccion, 
    detalles = [], 
    impuesto_nombre = 'IVA',
    impuesto_porcentaje = 0,
    retencion_porcentaje = 0
  } = req.body;

  const usuario_id = req.usuario.id;

  try {
    const subtotalCalculado = detalles.reduce((acc, item) => {
      const cant = Number(item.cantidad) || 0;
      const precio = Number(item.precio_unitario) || 0;
      return acc + (cant * precio);
    }, 0);

    const porcImp = Number(impuesto_porcentaje) || 0;
    const porcRet = Number(retencion_porcentaje) || 0;

    const impuestoMontoCalculado = subtotalCalculado * (porcImp / 100);
    const retencionMontoCalculada = subtotalCalculado * (porcRet / 100);
    const totalNeto = subtotalCalculado + impuestoMontoCalculado - retencionMontoCalculada;

    const queryFactura = `
      INSERT INTO facturas 
      (usuario_id, tipo_documento, cliente_id, cliente_nombre, cliente_email, cliente_telefono, cliente_direccion, numero_factura, subtotal, impuesto_nombre, impuesto_porcentaje, impuesto_monto, retencion_monto, monto, total, fecha_emision, estado) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'pendiente')
    `;

    const [result] = await pool.query(queryFactura, [
      usuario_id || null,
      tipo_documento || 'factura',
      cliente_id || null,
      cliente_nombre || '',
      cliente_email || '',
      cliente_telefono || '',
      cliente_direccion || '',
      numero_factura || `FAC-${Date.now()}`,
      subtotalCalculado.toFixed(2),
      impuesto_nombre || 'IVA',
      porcImp,
      impuestoMontoCalculado.toFixed(2),
      retencionMontoCalculada.toFixed(2),
      totalNeto.toFixed(2),
      totalNeto.toFixed(2)
    ]);

    const facturaId = result.insertId;

    if (detalles.length > 0) {
      const queryDetalles = `
        INSERT INTO detalles_factura (factura_id, descripcion, cantidad, precio_unitario, subtotal)
        VALUES ?
      `;
      const valoresDetalles = detalles.map(item => [
        facturaId,
        item.descripcion || '',
        Number(item.cantidad) || 1,
        Number(item.precio_unitario) || 0,
        ((Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0)).toFixed(2)
      ]);

      await pool.query(queryDetalles, [valoresDetalles]);
    }

    res.json({
      status: 'success',
      message: 'Documento registrado exitosamente',
      facturaId
    });

  } catch (error) {
    console.error('🔥 ERROR DETALLADO EN FACTURACIÓN:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Error interno del servidor al procesar el comprobante',
      detalles_error: error.message
    });
  }
});

// --- RUTA: Obtener Facturas / Comprobantes ---
app.get('/api/facturas', verificarToken, async (req, res) => {
    try {
        const usuario_id = req.usuario.id; 

        const [facturas] = await pool.query(
            `SELECT f.*, c.nombre AS cliente_nombre 
             FROM facturas f 
             LEFT JOIN clientes c ON f.cliente_id = c.id 
             WHERE f.usuario_id = ? 
             ORDER BY f.id DESC`,
            [usuario_id]
        );

        res.json({
            status: 'success',
            cantidad: facturas.length,
            data: facturas
        });

    } catch (error) {
        console.error('Error al obtener facturas:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al cargar las facturas' });
    }
});

// --- RUTA: Actualizar Estado Factura ---
app.put('/api/facturas/:id/estado', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body; 
        const usuario_id = req.usuario.id; 

        const [resultado] = await pool.query(
            'UPDATE facturas SET estado = ? WHERE id = ? AND usuario_id = ?',
            [estado, id, usuario_id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ status: 'error', message: 'Factura no encontrada o acceso denegado' });
        }

        res.json({
            status: 'success',
            message: `¡Factura #${id} actualizada exitosamente al estado: ${estado}!`
        });

    } catch (error) {
        console.error('Error al actualizar factura:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al actualizar la factura' });
    }
});

// ==========================================
// NUEVO: CONVERTIR COTIZACIÓN A FACTURA EN 1 CLIC
// ==========================================
app.put('/api/facturas/:id/convertir-factura', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const usuario_id = req.usuario.id;
    const nuevoNumeroFactura = `FAC-${Math.floor(1000 + Math.random() * 9000)}`;

    const [resultado] = await pool.query(
      `UPDATE facturas 
       SET tipo_documento = 'factura', 
           numero_factura = ? 
       WHERE id = ? AND usuario_id = ? AND tipo_documento = 'cotizacion'`,
      [nuevoNumeroFactura, id, usuario_id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'No se pudo convertir: el comprobante no existe o no es una cotización.' 
      });
    }

    res.json({
      status: 'success',
      message: '¡Cotización convertida en Factura exitosamente!',
      nuevoNumero: nuevoNumeroFactura
    });

  } catch (error) {
    console.error('Error al convertir cotización:', error);
    res.status(500).json({ status: 'error', message: 'Error interno del servidor al convertir comprobante' });
  }
});

// --- RUTA: Agregar Detalle a Factura ---
app.post('/api/facturas/:id/detalles', verificarToken, async (req, res) => {
    try {
        const factura_id = req.params.id; 
        const { descripcion, cantidad, precio_unitario } = req.body;
        const usuario_id = req.usuario.id;

        const [verificacion] = await pool.query(
            'SELECT id FROM facturas WHERE id = ? AND usuario_id = ?',
            [factura_id, usuario_id]
        );

        if (verificacion.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Factura no encontrada o acceso denegado' });
        }

        const subtotal = cantidad * precio_unitario;

        const [resultado] = await pool.query(
            'INSERT INTO detalles_factura (factura_id, descripcion, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
            [factura_id, descripcion, cantidad, precio_unitario, subtotal]
        );

        res.status(201).json({
            status: 'success',
            message: '¡Servicio agregado a la factura exitosamente!',
            detalleId: resultado.insertId,
            subtotal: subtotal
        });

    } catch (error) {
        console.error('Error al agregar detalle:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al guardar el detalle' });
    }
});

// --- RUTA: Obtener Factura Individual ---
app.get('/api/facturas/:id', verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const usuario_id = req.usuario.id;

        const [facturaResult] = await pool.query(
            `SELECT f.*, c.nombre AS cliente_nombre, c.email AS cliente_email, c.telefono AS cliente_telefono, c.direccion AS cliente_direccion
             FROM facturas f
             LEFT JOIN clientes c ON f.cliente_id = c.id
             WHERE f.id = ? AND f.usuario_id = ?`,
            [id, usuario_id]
        );

        if (facturaResult.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Factura no encontrada o acceso denegado' });
        }

        const [detalles] = await pool.query(
            'SELECT id, descripcion, cantidad, precio_unitario, subtotal FROM detalles_factura WHERE factura_id = ?',
            [id]
        );

        res.json({
            status: 'success',
            data: {
                ...facturaResult[0],
                detalles
            }
        });

    } catch (error) {
        console.error('Error al obtener la factura completa:', error);
        res.status(500).json({ status: 'error', message: 'Error interno al cargar la factura' });
    }
});

// 1. OBTENER LA CONFIGURACIÓN FISCAL PREDETERMINADA DEL USUARIO
app.get('/api/usuarios/configuracion-fiscal', verificarToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT impuesto_nombre, impuesto_porcentaje, retencion_porcentaje FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );
    if (rows.length > 0) {
      res.json({ status: 'success', data: rows[0] });
    } else {
      res.json({ status: 'success', data: { impuesto_nombre: 'IVA', impuesto_porcentaje: 15.00, retencion_porcentaje: 0.00 } });
    }
  } catch (error) {
    console.error('Error al obtener configuración fiscal:', error);
    res.status(500).json({ status: 'error', message: 'Error interno al consultar perfil fiscal' });
  }
});

// 2. ACTUALIZAR LA CONFIGURACIÓN FISCAL PREDETERMINADA
app.put('/api/usuarios/configuracion-fiscal', verificarToken, async (req, res) => {
  const { impuesto_nombre, impuesto_porcentaje, retencion_porcentaje } = req.body;
  try {
    await pool.query(
      'UPDATE usuarios SET impuesto_nombre = ?, impuesto_porcentaje = ?, retencion_porcentaje = ? WHERE id = ?',
      [impuesto_nombre, impuesto_porcentaje, retencion_porcentaje, req.usuario.id]
    );
    res.json({ status: 'success', message: 'Impuesto predeterminado actualizado correctamente' });
  } catch (error) {
    console.error('Error al guardar impuesto predeterminado:', error);
    res.status(500).json({ status: 'error', message: 'Error al actualizar perfil fiscal' });
  }
});

// --- MÓDULO DE PRODUCTOS ---
app.get('/api/productos', verificarToken, async (req, res) => {
  const usuario_id = req.usuario.id;
  try {
    const [rows] = await pool.query('SELECT id, codigo, nombre, precio, stock FROM productos WHERE usuario_id = ?', [usuario_id]);
    res.json({ status: 'success', data: rows });
  } catch (error) {
    console.error('Error GET productos:', error);
    res.status(500).json({ status: 'error', message: 'Error al obtener productos' });
  }
});

app.put('/api/productos/:id', verificarToken, async (req, res) => {
  const { codigo, nombre, precio, stock } = req.body;
  const { id } = req.params;
  const usuario_id = req.usuario.id;
  
  try {
    await pool.query(
      'UPDATE productos SET codigo = ?, nombre = ?, precio = ?, stock = ? WHERE id = ? AND usuario_id = ?',
      [codigo, nombre, precio, stock || 0, id, usuario_id]
    );
    res.json({ status: 'success', message: 'Producto actualizado' });
  } catch (err) {
    console.error('Error PUT productos:', err);
    res.status(500).json({ status: 'error', message: 'Error al actualizar el producto' });
  }
});

app.post('/api/productos', verificarToken, async (req, res) => {
    const { codigo, nombre, precio } = req.body;
    const usuario_id = req.usuario.id;
    try {
        const [result] = await pool.query(
            'INSERT INTO productos (usuario_id, codigo, nombre, precio) VALUES (?, ?, ?, ?)',
            [usuario_id, codigo, nombre, precio]
        );
        res.status(201).json({ status: 'success', message: 'Producto creado', id: result.insertId });
    } catch (err) {
        console.error("🔥 Error POST productos:", err);
        res.status(500).json({ status: 'error', message: 'Error al crear el producto' });
    }
});

app.delete('/api/productos/:id', verificarToken, async (req, res) => {
    const { id } = req.params;
    const usuario_id = req.usuario.id;
    try {
        await pool.query('DELETE FROM productos WHERE id = ? AND usuario_id = ?', [id, usuario_id]);
        res.json({ status: 'success', message: 'Producto eliminado' });
    } catch (err) {
        console.error("🔥 Error DELETE productos:", err);
        res.status(500).json({ status: 'error', message: 'Error al eliminar el producto' });
    }
});

// --- RUTA PÚBLICA BLINDADA ---
app.get('/api/facturas/publica/:param', async (req, res) => {
    try {
        const { param } = req.params;

        const [facturas] = await pool.query(
            `SELECT f.*, c.nombre AS cliente_nombre, c.email AS cliente_email, 
                    c.telefono AS cliente_telefono, c.direccion AS cliente_direccion
             FROM facturas f
             LEFT JOIN clientes c ON f.cliente_id = c.id
             WHERE f.id = ? OR f.numero_factura = ?`,
            [param, param]
        );

        if (facturas.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Factura no encontrada' });
        }

        const factura = facturas[0];

        const [detalles] = await pool.query(
            'SELECT * FROM detalles_factura WHERE factura_id = ?',
            [factura.id]
        );

        factura.detalles = detalles;

        res.json({
            status: 'success',
            data: factura
        });
    } catch (error) {
        console.error('Error al obtener factura pública:', error);
        res.status(500).json({ status: 'error', message: 'Error en el servidor' });
    }
});

// --- RUTA: Dar de baja la cuenta de usuario (Protegida) ---
app.delete('/api/usuarios/me', verificarToken, async (req, res) => {
  const usuario_id = req.usuario.id;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query('DELETE FROM detalles_factura WHERE factura_id IN (SELECT id FROM facturas WHERE usuario_id = ?)', [usuario_id]);
    await connection.query('DELETE FROM facturas WHERE usuario_id = ?', [usuario_id]);
    await connection.query('DELETE FROM clientes WHERE usuario_id = ?', [usuario_id]);
    await connection.query('DELETE FROM productos WHERE usuario_id = ?', [usuario_id]);
    await connection.query('DELETE FROM plantillas WHERE usuario_id = ?', [usuario_id]);

    const [resultado] = await connection.query('DELETE FROM usuarios WHERE id = ?', [usuario_id]);

    await connection.commit();

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado' });
    }

    res.json({ status: 'success', message: 'Cuenta y datos asociados eliminados correctamente.' });
  } catch (error) {
    await connection.rollback();
    console.error('Error al dar de baja la cuenta:', error);
    res.status(500).json({ status: 'error', message: 'Error interno al procesar la baja de la cuenta' });
  } finally {
    connection.release();
  }
});

// --- RUTA: Actualizar Logo y Perfil de Empresa (Protegida) ---
app.put('/api/usuarios/perfil', verificarToken, async (req, res) => {
  const usuario_id = req.usuario.id;
  const { nombre_empresa, logo_url, tipo_empresa } = req.body;

  try {
    await pool.query(
      'UPDATE usuarios SET nombre_empresa = COALESCE(?, nombre_empresa), logo_url = COALESCE(?, logo_url), tipo_empresa = COALESCE(?, tipo_empresa) WHERE id = ?',
      [nombre_empresa, logo_url, tipo_empresa, usuario_id]
    );

    res.json({ status: 'success', message: 'Perfil de empresa actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({ status: 'error', message: 'Error al actualizar datos de empresa' });
  }
});

// ==========================================
// RUTA: MÓDULO DE REPORTES Y MÉTRICAS FINANCIERAS
// ==========================================
app.get('/api/reportes', verificarToken, async (req, res) => {
  try {
    const usuario_id = req.usuario.id;
    const { inicio, fin } = req.query;

    // Filtro dinámico de fechas (opcional)
    let filtroFecha = '';
    let filtroFechaF = '';
    const paramsFecha = [];

    if (inicio) {
      filtroFecha += ' AND DATE(fecha_emision) >= ?';
      filtroFechaF += ' AND DATE(f.fecha_emision) >= ?';
      paramsFecha.push(inicio);
    }
    if (fin) {
      filtroFecha += ' AND DATE(fecha_emision) <= ?';
      filtroFechaF += ' AND DATE(f.fecha_emision) <= ?';
      paramsFecha.push(fin);
    }

    const paramsBase = [usuario_id, ...paramsFecha];

    // 1. Resumen ejecutivo (KPIs)
    const [resumenRows] = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo') AND LOWER(estado) = 'pagada' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS total_cobrado,
        COALESCE(SUM(CASE WHEN COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo') AND LOWER(estado) = 'pendiente' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS total_pendiente,
        COALESCE(SUM(CASE WHEN COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo') AND LOWER(estado) = 'pagada' THEN COALESCE(impuesto_monto, 0) ELSE 0 END), 0) AS impuesto_cobrado,
        COALESCE(SUM(CASE WHEN COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo') AND LOWER(estado) = 'pagada' THEN COALESCE(retencion_monto, 0) ELSE 0 END), 0) AS retencion_acumulada,
        COALESCE(SUM(CASE WHEN tipo_documento = 'nota_credito' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS total_notas_credito,
        COUNT(CASE WHEN COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo') THEN 1 END) AS cantidad_ventas,
        COUNT(CASE WHEN tipo_documento = 'cotizacion' THEN 1 END) AS cantidad_cotizaciones,
        COALESCE(SUM(CASE WHEN tipo_documento = 'cotizacion' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS monto_cotizaciones
      FROM facturas
      WHERE usuario_id = ? ${filtroFecha}`,
      paramsBase
    );

    const resumen = resumenRows[0];
    const totalVentas = Number(resumen.total_cobrado) + Number(resumen.total_pendiente);
    const cantidadVentas = Number(resumen.cantidad_ventas);
    const ticketPromedio = cantidadVentas > 0 ? totalVentas / cantidadVentas : 0;

    // 2. Tendencia de ventas por mes
    const [ventasMensuales] = await pool.query(
      `SELECT
        DATE_FORMAT(fecha_emision, '%Y-%m') AS mes,
        COALESCE(SUM(CASE WHEN LOWER(estado) = 'pagada' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS cobrado,
        COALESCE(SUM(CASE WHEN LOWER(estado) = 'pendiente' THEN COALESCE(monto, total, 0) ELSE 0 END), 0) AS pendiente
      FROM facturas
      WHERE usuario_id = ?
        AND fecha_emision IS NOT NULL
        AND COALESCE(NULLIF(tipo_documento, ''), 'factura') IN ('factura', 'recibo')
        ${filtroFecha}
      GROUP BY DATE_FORMAT(fecha_emision, '%Y-%m')
      ORDER BY mes ASC`,
      paramsBase
    );

    // 3. Top 5 Clientes que más facturan
    const [topClientes] = await pool.query(
      `SELECT
        cliente,
        COUNT(*) AS documentos,
        COALESCE(SUM(monto_real), 0) AS total_facturado,
        COALESCE(SUM(monto_pagado), 0) AS total_pagado
      FROM (
        SELECT
          COALESCE(NULLIF(TRIM(c.nombre), ''), NULLIF(TRIM(f.cliente_nombre), ''), CONCAT('Cliente #', COALESCE(f.cliente_id, 0))) AS cliente,
          COALESCE(f.monto, f.total, 0) AS monto_real,
          CASE WHEN LOWER(f.estado) = 'pagada' THEN COALESCE(f.monto, f.total, 0) ELSE 0 END AS monto_pagado
        FROM facturas f
        LEFT JOIN clientes c ON f.cliente_id = c.id
        WHERE f.usuario_id = ?
          AND COALESCE(NULLIF(f.tipo_documento, ''), 'factura') IN ('factura', 'recibo')
          ${filtroFechaF}
      ) AS sub_clientes
      GROUP BY cliente
      ORDER BY total_facturado DESC
      LIMIT 5`,
      paramsBase
    );

    // 4. Top 5 Productos / Servicios más vendidos
    const [topProductos] = await pool.query(
      `SELECT
        producto,
        COALESCE(SUM(cantidad), 0) AS unidades,
        COALESCE(SUM(subtotal), 0) AS ingresos
      FROM (
        SELECT
          COALESCE(NULLIF(TRIM(d.descripcion), ''), 'Sin descripción') AS producto,
          COALESCE(d.cantidad, 0) AS cantidad,
          COALESCE(d.subtotal, 0) AS subtotal
        FROM detalles_factura d
        INNER JOIN facturas f ON d.factura_id = f.id
        WHERE f.usuario_id = ?
          AND COALESCE(NULLIF(f.tipo_documento, ''), 'factura') IN ('factura', 'recibo')
          ${filtroFechaF}
      ) AS sub_productos
      GROUP BY producto
      ORDER BY ingresos DESC
      LIMIT 5`,
      paramsBase
    );

    // 5. Listado detallado para exportar a Excel (CSV)
    const [documentosCsv] = await pool.query(
      `SELECT
        f.numero_factura,
        COALESCE(NULLIF(f.tipo_documento, ''), 'factura') AS tipo_documento,
        f.fecha_emision,
        COALESCE(NULLIF(TRIM(c.nombre), ''), NULLIF(TRIM(f.cliente_nombre), ''), CONCAT('Cliente #', COALESCE(f.cliente_id, 0))) AS cliente,
        COALESCE(f.subtotal, 0) AS subtotal,
        COALESCE(f.impuesto_nombre, 'Impuesto') AS impuesto_nombre,
        COALESCE(f.impuesto_porcentaje, 0) AS impuesto_porcentaje,
        COALESCE(f.impuesto_monto, 0) AS impuesto_monto,
        COALESCE(f.retencion_monto, 0) AS retencion_monto,
        COALESCE(f.monto, f.total, 0) AS total,
        f.estado
      FROM facturas f
      LEFT JOIN clientes c ON f.cliente_id = c.id
      WHERE f.usuario_id = ? ${filtroFechaF}
      ORDER BY f.fecha_emision DESC, f.id DESC`,
      paramsBase
    );

    res.json({
      status: 'success',
      data: {
        resumen: {
          total_cobrado: Number(resumen.total_cobrado),
          total_pendiente: Number(resumen.total_pendiente),
          impuesto_cobrado: Number(resumen.impuesto_cobrado),
          retencion_acumulada: Number(resumen.retencion_acumulada),
          total_notas_credito: Number(resumen.total_notas_credito),
          cantidad_ventas: cantidadVentas,
          ticket_promedio: ticketPromedio,
          cantidad_cotizaciones: Number(resumen.cantidad_cotizaciones),
          monto_cotizaciones: Number(resumen.monto_cotizaciones)
        },
        ventasMensuales,
        topClientes,
        topProductos,
        documentosCsv
      }
    });
  } catch (error) {
    console.error('Error al generar reportes:', error);
    res.status(500).json({ status: 'error', message: 'Error interno al calcular los reportes' });
  }
});

// --- ARRANCAR SERVIDOR ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});