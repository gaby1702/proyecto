const { DataTypes } = require('sequelize');
const sequelize = require('./conexion');

// Tabla de usuarios del sistema.
const Usuario = sequelize.define('Usuario', {
  nombre: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  rol: { type: DataTypes.STRING, defaultValue: 'vendedor' },
  intentos: { type: DataTypes.INTEGER, defaultValue: 0 },
  bloqueadoHasta: { type: DataTypes.DATE, allowNull: true }
});

// Tabla de productos de Entel, Tigo y Viva.
const Producto = sequelize.define('Producto', {
  nombre: { type: DataTypes.STRING, allowNull: false },
  operadora: { type: DataTypes.STRING, allowNull: false },
  tipo: { type: DataTypes.STRING, allowNull: false },
  precioCompra: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  precioVenta: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  activo: { type: DataTypes.BOOLEAN, defaultValue: true }
});

// Cabecera del pedido.
const Pedido = sequelize.define('Pedido', {
  proveedor: { type: DataTypes.STRING, allowNull: false },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  total: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  activo: { type: DataTypes.BOOLEAN, defaultValue: true }
});

// Productos que forman parte de cada pedido.
const DetallePedido = sequelize.define('DetallePedido', {
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  precioUnitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
});

// Historial de ingresos y salidas del sistema.
const RegistroAcceso = sequelize.define('RegistroAcceso', {
  usuario: DataTypes.STRING,
  ip: DataTypes.STRING,
  evento: DataTypes.STRING,
  navegador: DataTypes.STRING,
  fechaHora: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

Pedido.hasMany(DetallePedido, { as: 'detalles', onDelete: 'CASCADE' });
DetallePedido.belongsTo(Pedido);
Producto.hasMany(DetallePedido);
DetallePedido.belongsTo(Producto);

module.exports = { sequelize, Usuario, Producto, Pedido, DetallePedido, RegistroAcceso };
