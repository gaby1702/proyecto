const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { Pedido, Producto, RegistroAcceso } = require('../models/modelos');
const { verificarSesion, verificarAdmin } = require('../middleware');

// RESUMEN PARA LA PANTALLA PRINCIPAL Y EL GRÁFICO
router.get('/resumen', verificarSesion, async (req, res) => {
  try {
    const productos = await Producto.count({ where: { activo: true } });
    const pedidos = await Pedido.findAll({ where: { activo: true } });
    const totalCompras = pedidos.reduce((suma, pedido) => suma + Number(pedido.total), 0);
    const grafico = await Pedido.findAll({ attributes: ['fecha', 'total'], where: { activo: true }, order: [['fecha', 'ASC']] });
    res.json({ productos, cantidadPedidos: pedidos.length, totalCompras, grafico });
  } catch (error) { res.status(500).json({ mensaje: 'Error al generar el resumen' }); }
});

// GENERAR REPORTE PDF
router.get('/reporte-pdf', verificarSesion, async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({ where: { activo: true }, order: [['fecha', 'DESC']] });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte-pedidos.pdf');
    const pdf = new PDFDocument();
    pdf.pipe(res);
    pdf.fontSize(18).text('REPORTE DE PEDIDOS - MI TIENDA', { align: 'center' });
    pdf.moveDown();
    let total = 0;
    pedidos.forEach((pedido) => {
      pdf.fontSize(11).text(`Fecha: ${pedido.fecha} | Proveedor: ${pedido.proveedor} | Total: Bs ${pedido.total}`);
      total += Number(pedido.total);
    });
    pdf.moveDown();
    pdf.fontSize(13).text(`TOTAL GENERAL: Bs ${total.toFixed(2)}`);
    pdf.end();
  } catch (error) { res.status(500).json({ mensaje: 'Error al generar el PDF' }); }
});

// LISTAR REGISTROS DE ACCESO (SOLO ADMINISTRADOR)
router.get('/accesos', verificarSesion, verificarAdmin, async (req, res) => {
  try { res.json(await RegistroAcceso.findAll({ order: [['fechaHora', 'DESC']], limit: 100 })); }
  catch (error) { res.status(500).json({ mensaje: 'Error al consultar accesos' }); }
});

module.exports = router;
