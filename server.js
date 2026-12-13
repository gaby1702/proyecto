require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { sequelize, Usuario } = require('./models/modelos');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Importar las rutas, como en el ejemplo de la práctica.
const auth = require('./routes/auth');
const usuarios = require('./routes/usuarios');
const productos = require('./routes/productos');
const pedidos = require('./routes/pedidos');
const reportes = require('./routes/reportes');

// Utilizar las rutas con su dirección principal.
app.use('/api', auth);
app.use('/api/usuarios', usuarios);
app.use('/api/productos', productos);
app.use('/api/pedidos', pedidos);
app.use('/api', reportes);

// Ruta principal.
app.get('/', (req, res) => {
  res.json({ mensaje: 'Sistema de pedidos de la tienda', documentacion: '/api-docs' });
});

// Documentación de la API.
const documentacion = {
  openapi: '3.0.0',
  info: { title: 'API Mi Tienda de Recargas', version: '1.0.0', description: 'API para productos, pedidos y usuarios.' },
  paths: {
    '/api/login': { post: { summary: 'Iniciar sesión' } },
    '/api/productos': { get: { summary: 'Listar productos' }, post: { summary: 'Registrar producto' } },
    '/api/pedidos': { get: { summary: 'Listar pedidos' }, post: { summary: 'Registrar pedido' } },
    '/api/resumen': { get: { summary: 'Ver estadísticas' } },
    '/api/reporte-pdf': { get: { summary: 'Descargar reporte PDF' } }
  }
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentacion));

async function iniciar() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    const cantidad = await Usuario.count();
    if (cantidad === 0) {
      await Usuario.create({ nombre: 'Administrador', email: 'admin@tienda.com', password: await bcrypt.hash('Admin123!', 10), rol: 'admin' });
    }
    app.listen(process.env.PORT || 3000, () => console.log('Servidor listo en http://localhost:3000'));
  } catch (error) {
    console.log('Error de conexión con MySQL:', error.message);
  }
}

iniciar();
