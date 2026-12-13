const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const { Usuario } = require('../models/modelos');
const { verificarSesion, verificarAdmin, verificarDatos, nivelClave } = require('../middleware');

// LISTAR USUARIOS
router.get('/', verificarSesion, verificarAdmin, async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({ attributes: ['id', 'nombre', 'email', 'rol'] });
    res.json(usuarios);
  } catch (error) { res.status(500).json({ mensaje: 'Error al consultar usuarios' }); }
});

// REGISTRAR USUARIO
router.post('/', verificarSesion, verificarAdmin,
  [body('nombre').trim().notEmpty(), body('email').isEmail(), body('password').isLength({ min: 8 }), body('rol').isIn(['admin', 'vendedor'])], verificarDatos,
  async (req, res) => {
    try {
      const clave = await bcrypt.hash(req.body.password, 10);
      const usuario = await Usuario.create({ nombre: req.body.nombre, email: req.body.email, password: clave, rol: req.body.rol });
      res.json({ mensaje: 'Usuario registrado', nivel: nivelClave(req.body.password), id: usuario.id });
    } catch (error) { res.status(400).json({ mensaje: 'No se pudo registrar. Compruebe que el correo no esté repetido.' }); }
  }
);

module.exports = router;
