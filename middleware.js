const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { RegistroAcceso } = require('./models/modelos');

const CLAVE = process.env.JWT_SECRET || 'clave_local_de_prueba';
const captchas = {};
const recuperaciones = {};

function guardarAcceso(req, usuario, evento) {
  RegistroAcceso.create({ usuario: usuario, ip: req.ip, evento: evento, navegador: req.get('user-agent') }).catch(() => {});
}

function verificarDatos(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ mensaje: 'Revise los datos ingresados', errores: errores.array() });
  next();
}

function verificarSesion(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ mensaje: 'Debe iniciar sesión' });
  try {
    req.usuario = jwt.verify(token.replace('Bearer ', ''), CLAVE);
    next();
  } catch (error) { res.status(401).json({ mensaje: 'La sesión no es válida' }); }
}

function verificarAdmin(req, res, next) {
  if (req.usuario.rol !== 'admin') return res.status(403).json({ mensaje: 'No tiene permiso para esta opción' });
  next();
}

function nivelClave(clave) {
  if (clave.length >= 10 && /[A-Z]/.test(clave) && /[a-z]/.test(clave) && /[0-9]/.test(clave) && /[^A-Za-z0-9]/.test(clave)) return 'Fuerte';
  if (clave.length >= 8) return 'Intermedia';
  return 'Débil';
}

module.exports = { CLAVE, captchas, recuperaciones, guardarAcceso, verificarDatos, verificarSesion, verificarAdmin, nivelClave };
