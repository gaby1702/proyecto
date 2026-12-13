const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { Pedido, DetallePedido, Producto } = require('../models/modelos');
const { verificarSesion, verificarAdmin, verificarDatos } = require('../middleware');

// LISTAR PEDIDOS
router.get('/', verificarSesion, async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({
      where: { activo: true }, order: [['id', 'DESC']],
      include: [{ model: DetallePedido, as: 'detalles', include: [Producto] }]
    });
    res.json(pedidos);
  } catch (error) { res.status(500).json({ mensaje: 'Error al consultar pedidos' }); }
});

// REGISTRAR PEDIDO Y CALCULAR LOS TOTALES
router.post('/', verificarSesion,
  [body('proveedor').trim().notEmpty(), body('fecha').isISO8601(), body('detalles').isArray({ min: 1 })], verificarDatos,
  async (req, res) => {
    try {
      let total = 0;
      const detallesPreparados = [];
      for (const detalle of req.body.detalles) {
        const producto = await Producto.findByPk(detalle.ProductoId);
        if (!producto || !producto.activo) return res.status(400).json({ mensaje: 'Seleccione un producto válido' });
        const cantidad = Number(detalle.cantidad);
        const precio = Number(detalle.precioUnitario);
        if (cantidad <= 0 || precio < 0 || !Number.isFinite(cantidad) || !Number.isFinite(precio)) return res.status(400).json({ mensaje: 'Cantidad o precio no válido' });
        const subtotal = cantidad * precio;
        total += subtotal;
        detallesPreparados.push({ producto, cantidad, precio, subtotal });
      }
      const pedido = await Pedido.create({ proveedor: req.body.proveedor, fecha: req.body.fecha, total });
      for (const detalle of detallesPreparados) {
        await DetallePedido.create({ PedidoId: pedido.id, ProductoId: detalle.producto.id, cantidad: detalle.cantidad, precioUnitario: detalle.precio, subtotal: detalle.subtotal });
        detalle.producto.stock += detalle.cantidad;
        detalle.producto.precioCompra = detalle.precio;
        await detalle.producto.save();
      }
      res.json({ mensaje: 'Pedido registrado correctamente', total, pedido });
    } catch (error) { res.status(500).json({ mensaje: 'No se pudo registrar el pedido' }); }
  }
);

// ARCHIVAR PEDIDO (BAJA LÓGICA)
router.delete('/:id', verificarSesion, verificarAdmin, async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    pedido.activo = false;
    await pedido.save();
    res.json({ mensaje: 'Pedido archivado' });
  } catch (error) { res.status(500).json({ mensaje: 'Error al archivar el pedido' }); }
});

module.exports = router;
