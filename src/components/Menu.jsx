export default function Menu({ pagina, cambiarPagina, usuario, cerrarSesion }) {
  const opciones = ['Inicio', 'Productos', 'Pedidos', 'Historial', 'Estadísticas', 'Reporte PDF']
  if (usuario.rol === 'admin') opciones.push('Usuarios', 'Accesos')

  return (
    <header className="encabezado">
      <div>
        <h2>MI TIENDA DE RECARGAS</h2>
        <small>Control de tarjetas y líneas Entel · Tigo · Viva</small>
      </div>
      <nav>
        {opciones.map((opcion) => (
          <button key={opcion} className={pagina === opcion ? 'activo' : ''} onClick={() => cambiarPagina(opcion)}>
            {opcion}
          </button>
        ))}
      </nav>
      <div className="usuario-menu">
        <span>{usuario.nombre} ({usuario.rol})</span>
        <button onClick={cerrarSesion}>Cerrar sesión</button>
      </div>
    </header>
  )
}
