const API = 'http://localhost:3000/api'

// Esta función permite comunicarse con el backend.
export async function pedir(ruta, opciones = {}, token = '') {
  const respuesta = await fetch(API + ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
      ...opciones.headers
    }
  })

  if (opciones.responseType === 'blob') {
    if (!respuesta.ok) throw new Error('No se pudo generar el archivo')
    return respuesta.blob()
  }

  const datos = await respuesta.json()
  if (!respuesta.ok) throw new Error(datos.mensaje || 'Ocurrió un error')
  return datos
}

export { API }
