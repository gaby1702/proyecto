const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { Producto } = require('../models/modelos');
const { verificarSesion, verificarAdmin, verificarDatos } = require('../middleware');

// LISTAR PRODUCTOS ACTIVOS
router.get('/', verificarSesion, async (req, res) => {
  try { res.json(await Producto.findAll({ where: { activo: true }, order: [['id', 'DESC']] })); }
  catch (error) { res.status(500).json({ mensaje: 'Error al consultar productos' }); }
});

// REGISTRAR PRODUCTO
router.post('/', verificarSesion,
  [body('nombre').trim().notEmpty(), body('operadora').isIn(['Entel', 'Tigo', 'Viva']), body('tipo').isIn(['Tarjeta', 'Chip/Línea']), body('precioCompra').isFloat({ min: 0 }), body('precioVenta').isFloat({ min: 0 }), body('stock').isInt({ min: 0 })], verificarDatos,
  async (req, res) => {
    try {
      const producto = await Producto.create(req.body);
      res.json({ mensaje: 'Producto guardado', producto });
    } catch (error) { res.status(500).json({ mensaje: 'Error al guardar el producto' }); }
  }
);

// ACTUALIZAR PRODUCTO
router.put('/:id', verificarSesion, verificarAdmin, async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    await producto.update(req.body);
    res.json({ mensaje: 'Producto actualizado' });
  } catch (error) { res.status(500).json({ mensaje: 'Error al actualizar el producto' }); }
});

// ELIMINAR PRODUCTO (BAJA LÓGICA)
router.delete('/:id', verificarSesion, verificarAdmin, async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    producto.activo = false;
    await producto.save();
    res.json({ mensaje: 'Producto dado de baja' });
  } catch (error) { res.status(500).json({ mensaje: 'Error al eliminar el producto' }); }
});

module.exports = router;
