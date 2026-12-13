import { useState } from 'react'

export default function Pedidos({ productos, registrar }) {
  const [proveedor, setProveedor] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [precio, setPrecio] = useState('')
  const [mensaje, setMensaje] = useState('')

  const subtotal = Number(cantidad || 0) * Number(precio || 0)

  function elegirProducto(id) {
    setProductoId(id)
    const producto = productos.find((p) => p.id === Number(id))
    if (producto) setPrecio(producto.precioCompra)
  }

  async function enviar(e) {
    e.preventDefault()
    try {
      await registrar({ proveedor, fecha, detalles: [{ ProductoId: Number(productoId), cantidad: Number(cantidad), precioUnitario: Number(precio) }] })
      setMensaje('Pedido registrado. El stock se actualizó automáticamente.')
      setProveedor('')
      setCantidad(1)
      setPrecio('')
      setProductoId('')
    } catch (error) { setMensaje(error.message) }
  }

  return (
    <section>
      <h1>Registrar pedido</h1>
      <p>Registra la compra que realizas al por mayor.</p>
      <form className="tarjeta formulario" onSubmit={enviar}>
        <div className="campos">
          <label>Proveedor<input value={proveedor} onChange={(e) => setProveedor(e.target.value)} required placeholder="Ej. Lienta" /></label>
          <label>Fecha<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required /></label>
          <label>Producto<select value={productoId} onChange={(e) => elegirProducto(e.target.value)} required><option value="">Seleccionar producto</option>{productos.map((p) => <option key={p.id} value={p.id}>{p.nombre} - {p.operadora}</option>)}</select></label>
          <label>Cantidad<input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} required /></label>
          <label>Precio de compra por unidad (Bs)<input type="number" min="0" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} required /></label>
        </div>
        <div className="total-pedido"><span>Subtotal / Total a pagar</span><strong>Bs {subtotal.toFixed(2)}</strong></div>
        <button className="boton principal">Guardar pedido</button>
        {mensaje && <p className="aviso">{mensaje}</p>}
      </form>
      <div className="tarjeta explicacion"><h3>¿Cómo se calcula?</h3><p>Cantidad × precio de compra = subtotal. Cuando guardas el pedido, se registra en MySQL y aumenta el stock del producto.</p></div>
    </section>
  )
}
