import { useEffect, useState } from 'react'

const productoVacio = { nombre: '', operadora: 'Entel', tipo: 'Tarjeta', precioCompra: '', precioVenta: '', stock: 0 }

export default function Productos({ productos, guardar, eliminar, usuario }) {
  const [formulario, setFormulario] = useState(productoVacio)
  const [editando, setEditando] = useState(null)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => { setMensaje('') }, [productos])

  async function enviar(e) {
    e.preventDefault()
    try {
      await guardar(formulario, editando)
      setFormulario(productoVacio)
      setEditando(null)
      setMensaje('Producto guardado correctamente')
    } catch (error) { setMensaje(error.message) }
  }

  function editar(producto) {
    setFormulario({ ...producto })
    setEditando(producto.id)
  }

  return (
    <section>
      <h1>Productos</h1>
      <p>Registra las tarjetas y chips que tienes disponibles.</p>
      <form className="tarjeta formulario" onSubmit={enviar}>
        <h2>{editando ? 'Modificar producto' : 'Registrar producto'}</h2>
        <div className="campos">
          <label>Nombre<input value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} required /></label>
          <label>Operadora<select value={formulario.operadora} onChange={(e) => setFormulario({ ...formulario, operadora: e.target.value })}><option>Entel</option><option>Tigo</option><option>Viva</option></select></label>
          <label>Tipo<select value={formulario.tipo} onChange={(e) => setFormulario({ ...formulario, tipo: e.target.value })}><option>Tarjeta</option><option>Chip/Línea</option></select></label>
          <label>Precio de compra<input type="number" min="0" step="0.01" value={formulario.precioCompra} onChange={(e) => setFormulario({ ...formulario, precioCompra: e.target.value })} required /></label>
          <label>Precio de venta<input type="number" min="0" step="0.01" value={formulario.precioVenta} onChange={(e) => setFormulario({ ...formulario, precioVenta: e.target.value })} required /></label>
          <label>Stock<input type="number" min="0" value={formulario.stock} onChange={(e) => setFormulario({ ...formulario, stock: e.target.value })} required /></label>
        </div>
        <button className="boton principal">{editando ? 'Guardar cambios' : 'Registrar'}</button>
        {editando && <button type="button" className="boton" onClick={() => { setEditando(null); setFormulario(productoVacio) }}>Cancelar</button>}
        {mensaje && <p className="aviso">{mensaje}</p>}
      </form>
      <div className="tarjeta tabla-contenedor">
        <h2>Lista de productos</h2>
        <table><thead><tr><th>Nombre</th><th>Operadora</th><th>Tipo</th><th>Compra</th><th>Venta</th><th>Stock</th><th>Acciones</th></tr></thead>
          <tbody>{productos.map((p) => <tr key={p.id}><td>{p.nombre}</td><td>{p.operadora}</td><td>{p.tipo}</td><td>Bs {p.precioCompra}</td><td>Bs {p.precioVenta}</td><td>{p.stock}</td><td><button className="boton pequeno" onClick={() => editar(p)}>Editar</button>{usuario.rol === 'admin' && <button className="boton pequeno peligro" onClick={() => eliminar(p.id)}>Dar de baja</button>}</td></tr>)}</tbody>
        </table>
        {productos.length === 0 && <p>No hay productos registrados.</p>}
      </div>
    </section>
  )
}
