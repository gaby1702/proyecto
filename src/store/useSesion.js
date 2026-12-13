import { useState } from 'react'

// Guarda la sesión para que las páginas puedan saber quién ingresó.
export function useSesion() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [usuario, setUsuario] = useState(JSON.parse(localStorage.getItem('usuario') || 'null'))

  function guardarSesion(datos) {
    localStorage.setItem('token', datos.token)
    localStorage.setItem('usuario', JSON.stringify(datos.usuario))
    setToken(datos.token)
    setUsuario(datos.usuario)
  }

  function salir() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setToken('')
    setUsuario(null)
  }

  return { token, usuario, guardarSesion, salir }
}
