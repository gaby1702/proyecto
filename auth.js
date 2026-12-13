const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models/modelos');
const { guardarAcceso, verificarSesion, CLAVE, captchas, recuperaciones } = require('../middleware');

// CAPTCHA para el inicio de sesión.
router.get('/captcha', (req, res) => {
  const numero1 = Math.floor(Math.random() * 9) + 1;
  const numero2 = Math.floor(Math.random() * 9) + 1;
  const id = Date.now().toString();
  captchas[id] = numero1 + numero2;
  res.json({ id: id, pregunta: `¿Cuánto es ${numero1} + ${numero2}?` });
});

// Iniciar sesión y bloquear después de tres intentos.
router.post('/login', async (req, res) => {
  try {
    const { email, password, captchaId, respuestaCaptcha } = req.body;
    if (captchas[captchaId] === undefined || Number(respuestaCaptcha) !== captchas[captchaId]) {
      delete captchas[captchaId];
      return res.status(400).json({ mensaje: 'CAPTCHA incorrecto' });
    }
    delete captchas[captchaId];
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      guardarAcceso(req, email, 'Ingreso fallido');
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }
    if (usuario.bloqueadoHasta && new Date(usuario.bloqueadoHasta) > new Date()) {
      return res.status(423).json({ mensaje: 'Cuenta bloqueada temporalmente. Espere un minuto.' });
    }
    const correcto = await bcrypt.compare(password, usuario.password);
    if (!correcto) {
      usuario.intentos += 1;
      if (usuario.intentos >= 3) {
        usuario.bloqueadoHasta = new Date(Date.now() + 60000);
        usuario.intentos = 0;
      }
      await usuario.save();
      guardarAcceso(req, email, 'Ingreso fallido');
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }
    usuario.intentos = 0;
    usuario.bloqueadoHasta = null;
    await usuario.save();
    guardarAcceso(req, email, 'Ingreso');
    const token = jwt.sign({ id: usuario.id, email: usuario.email, rol: usuario.rol }, CLAVE, { expiresIn: '8h' });
    res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
});

router.post('/logout', verificarSesion, (req, res) => {
  guardarAcceso(req, req.usuario.email, 'Salida');
  res.json({ mensaje: 'Sesión cerrada' });
});

// Recuperación demostrativa: muestra un código en pantalla.
router.post('/recuperar', async (req, res) => {
  try {
    const usuario = await Usuario.findOne({ where: { email: req.body.email } });
    if (!usuario) return res.status(404).json({ mensaje: 'No existe ese correo' });
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    recuperaciones[req.body.email] = codigo;
    res.json({ mensaje: 'Código de demostración generado', codigo: codigo });
  } catch (error) { res.status(500).json({ mensaje: 'Error al recuperar la contraseña' }); }
});

router.post('/cambiar-clave', async (req, res) => {
  try {
    const { email, codigo, nuevaClave } = req.body;
    if (recuperaciones[email] !== codigo) return res.status(400).json({ mensaje: 'Código incorrecto' });
    if (!nuevaClave || nuevaClave.length < 8) return res.status(400).json({ mensaje: 'La clave debe tener al menos 8 caracteres' });
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(404).json({ mensaje: 'No existe ese correo' });
    usuario.password = await bcrypt.hash(nuevaClave, 10);
    await usuario.save();
    delete recuperaciones[email];
    res.json({ mensaje: 'Contraseña actualizada' });
  } catch (error) { res.status(500).json({ mensaje: 'Error al cambiar la contraseña' }); }
});

module.exports = router;
