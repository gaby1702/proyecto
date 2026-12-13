import { useState } from 'react'

export default function Usuarios({ usuarios, crearUsuario }) {
  const [form, setForm] = useState({ nombre: '', email: '', password: '', rol: 'vendedor' })
  const [mensaje, setMensaje] = useState('')
  let nivel = 'Débil'
  if (form.password.length >= 8) nivel = 'Intermedia'
  if (form.password.length >= 10 && /[A-Z]/.test(form.password) && /[a-z]/.test(form.password) && /[0-9]/.test(form.password) && /[^A-Za-z0-9]/.test(form.password)) nivel = 'Fuerte'

  async function enviar(e) {
    e.preventDefault()
    try {
      const respuesta = await crearUsuario(form)
      setMensaje(`Usuario creado. Nivel de contraseña: ${respuesta.nivel}`)
      setForm({ nombre: '', email: '', password: '', rol: 'vendedor' })
    } catch (error) { setMensaje(error.message) }
  }

  return <section><h1>Usuarios</h1><form className="tarjeta formulario" onSubmit={enviar}><h2>Crear usuario</h2>
    <div className="campos"><label>Nombre<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label><label>Correo<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label>Contraseña<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength="8" required /></label><label>Rol<select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}><option value="vendedor">Vendedor</option><option value="admin">Administrador</option></select></label></div>
    <p>Seguridad de la contraseña: <b>{nivel}</b></p><button className="boton principal">Guardar usuario</button>{mensaje && <p>{mensaje}</p>}</form>
    <div className="tarjeta"><h2>Usuarios registrados</h2>{usuarios.map((u) => <p key={u.id}>{u.nombre} - {u.email} - {u.rol}</p>)}</div>
  </section>
}
