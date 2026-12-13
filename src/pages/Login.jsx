import { useEffect, useState } from 'react'
import { API, pedir } from '../data/api'

export default function Login({ ingresar, mensaje }) {
  const [captcha, setCaptcha] = useState({})
  const [datos, setDatos] = useState({ email: '', password: '', respuestaCaptcha: '' })
  const [recuperar, setRecuperar] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [nuevaClave, setNuevaClave] = useState('')
  const [aviso, setAviso] = useState('')

  async function cargarCaptcha() {
    const respuesta = await fetch(API + '/captcha')
    setCaptcha(await respuesta.json())
  }

  useEffect(() => {
    cargarCaptcha()
  }, [])

  async function enviar(e) {
    e.preventDefault()
    await ingresar({ ...datos, captchaId: captcha.id })
    setDatos({ ...datos, respuestaCaptcha: '' })
    cargarCaptcha()
  }

  async function pedirCodigo() {
    try {
      const resultado = await pedir('/recuperar', {
        method: 'POST',
        body: JSON.stringify({ email: datos.email })
      })

      setCodigo(resultado.codigo)
      setAviso(`Código de demostración: ${resultado.codigo}`)
    } catch (error) {
      setAviso(error.message)
    }
  }

  async function cambiarClave(e) {
    e.preventDefault()

    try {
      const resultado = await pedir('/cambiar-clave', {
        method: 'POST',
        body: JSON.stringify({ email: datos.email, codigo, nuevaClave })
      })

      setAviso(resultado.mensaje)
      setRecuperar(false)
    } catch (error) {
      setAviso(error.message)
    }
  }

  return (
    <div className="login-fondo">
      <form className="tarjeta login" onSubmit={recuperar ? cambiarClave : enviar}>

        <h1>Mi Tienda de Recargas</h1>
        <p>Ingresa al sistema para registrar tus pedidos.</p>

        <label>Correo electrónico</label>
        <input
          type="email"
          value={datos.email}
          onChange={(e) => setDatos({ ...datos, email: e.target.value })}
          required
        />

        {!recuperar && <>
          <label>Contraseña</label>
          <input
            type="password"
            value={datos.password}
            onChange={(e) => setDatos({ ...datos, password: e.target.value })}
            required
          />

          <label>{captcha.pregunta}</label>
          <input
            value={datos.respuestaCaptcha}
            onChange={(e) => setDatos({ ...datos, respuestaCaptcha: e.target.value })}
            required
          />

          <button className="boton principal">Ingresar</button>

          <button
            type="button"
            className="enlace"
            onClick={() => setRecuperar(true)}
          >
            Olvidé mi contraseña
          </button>
        </>}

        {recuperar && <>
          <button type="button" className="boton" onClick={pedirCodigo}>
            Solicitar código
          </button>

          <label>Código recibido</label>
          <input value={codigo} onChange={(e) => setCodigo(e.target.value)} />

          <label>Nueva contraseña</label>
          <input
            type="password"
            value={nuevaClave}
            onChange={(e) => setNuevaClave(e.target.value)}
          />

          <button className="boton principal">
            Cambiar contraseña
          </button>

          <button
            type="button"
            className="enlace"
            onClick={() => setRecuperar(false)}
          >
            Volver al inicio
          </button>
        </>}

        {mensaje && <p className="error">{mensaje}</p>}
        {aviso && <p className="aviso">{aviso}</p>}

      </form>
    </div>
  )
}

