import { useEffect, useState } from 'react'
import Menu from './components/Menu'
import Login from './pages/Login'
import Inicio from './pages/Inicio'
import Productos from './pages/Productos'
import Pedidos from './pages/Pedidos'
import Historial from './pages/Historial'
import Estadisticas from './pages/Estadisticas'
import Usuarios from './pages/Usuarios'
import Accesos from './pages/Accesos'
import { pedir } from './data/api'
import { useSesion } from './store/useSesion'
import './style.css'

export default function App() {
  const { token, usuario, guardarSesion, salir } = useSesion()
  const [pagina, setPagina] = useState('Inicio')
  const [mensaje, setMensaje] = useState('')
  const [productos, setProductos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [resumen, setResumen] = useState({})
  const [usuarios, setUsuarios] = useState([])
  const [accesos, setAccesos] = useState([])

  async function cargarDatos() {
    try {
      const listaProductos = await pedir('/productos', {}, token)
      const listaPedidos = await pedir('/pedidos', {}, token)
      const datosResumen = await pedir('/resumen', {}, token)
      setProductos(listaProductos)
      setPedidos(listaPedidos)
      setResumen(datosResumen)
      if (usuario.rol === 'admin') {
        setUsuarios(await pedir('/usuarios', {}, token))
        setAccesos(await pedir('/accesos', {}, token))
      }
    } catch (error) { setMensaje(error.message) }
  }

  useEffect(() => {
    if (token && usuario) cargarDatos()
  }, [token])

  async function ingresar(datos) {
    try {
      const respuesta = await pedir('/login', { method: 'POST', body: JSON.stringify(datos) })
      guardarSesion(respuesta)
      setMensaje('')
    } catch (error) { setMensaje(error.message) }
  }

  async function cerrarSesion() {
    try { await pedir('/logout', { method: 'POST', body: '{}' }, token) } catch (error) {}
    salir()
  }

  async function guardarProducto(datos, id) {
    const ruta = id ? `/productos/${id}` : '/productos'
    const metodo = id ? 'PUT' : 'POST'
    await pedir(ruta, { method: metodo, body: JSON.stringify(datos) }, token)
    await cargarDatos()
  }

  async function eliminarProducto(id) {
    if (!confirm('¿Deseas dar de baja este producto?')) return
    await pedir(`/productos/${id}`, { method: 'DELETE' }, token)
    await cargarDatos()
  }

  async function registrarPedido(datos) {
    await pedir('/pedidos', { method: 'POST', body: JSON.stringify(datos) }, token)
    await cargarDatos()
  }

  async function archivarPedido(id) {
    if (!confirm('¿Deseas archivar este pedido?')) return
    await pedir(`/pedidos/${id}`, { method: 'DELETE' }, token)
    await cargarDatos()
  }

  async function crearUsuario(datos) {
    const respuesta = await pedir('/usuarios', { method: 'POST', body: JSON.stringify(datos) }, token)
    await cargarDatos()
    return respuesta
  }

  async function descargarPDF() {
    try {
      const archivo = await pedir('/reporte-pdf', { responseType: 'blob' }, token)
      const enlace = document.createElement('a')
      enlace.href = URL.createObjectURL(archivo)
      enlace.download = 'reporte-pedidos.pdf'
      enlace.click()
      URL.revokeObjectURL(enlace.href)
    } catch (error) { setMensaje(error.message) }
  }

  if (!token || !usuario) return <Login ingresar={ingresar} mensaje={mensaje} />

  function mostrarPagina() {
    if (pagina === 'Inicio') return <Inicio resumen={resumen} />
    if (pagina === 'Productos') return <Productos productos={productos} guardar={guardarProducto} eliminar={eliminarProducto} usuario={usuario} />
    if (pagina === 'Pedidos') return <Pedidos productos={productos} registrar={registrarPedido} />
    if (pagina === 'Historial') return <Historial pedidos={pedidos} archivar={archivarPedido} usuario={usuario} />
    if (pagina === 'Estadísticas') return <Estadisticas resumen={resumen} />
    if (pagina === 'Reporte PDF') return <section><h1>Reporte PDF</h1><div className="tarjeta"><p>Descarga un reporte con los pedidos registrados y el total de las compras.</p><button className="boton principal" onClick={descargarPDF}>Generar reporte PDF</button></div></section>
    if (pagina === 'Usuarios' && usuario.rol === 'admin') return <Usuarios usuarios={usuarios} crearUsuario={crearUsuario} />
    if (pagina === 'Accesos' && usuario.rol === 'admin') return <Accesos accesos={accesos} />
    return <Inicio resumen={resumen} />
  }

  return <>
    <Menu pagina={pagina} cambiarPagina={(nombre) => { setPagina(nombre); setMensaje('') }} usuario={usuario} cerrarSesion={cerrarSesion} />
    <main className="contenido">
      {mensaje && <p className="mensaje">{mensaje}</p>}
      {mostrarPagina()}
    </main>
    <footer>Mi Tienda de Recargas · Proyecto de práctica</footer>
  </>
}
