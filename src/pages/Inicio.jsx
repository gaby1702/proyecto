export default function Inicio({ resumen }) {
  return (
    <section>
      <h1>Inicio</h1>
      <p>Resumen general de los pedidos y productos de la tienda.</p>
      <div className="resumen-grid">
        <div className="tarjeta"><h3>Productos registrados</h3><strong>{resumen.productos || 0}</strong></div>
        <div className="tarjeta"><h3>Pedidos realizados</h3><strong>{resumen.cantidadPedidos || 0}</strong></div>
        <div className="tarjeta"><h3>Total comprado</h3><strong>Bs {Number(resumen.totalCompras || 0).toFixed(2)}</strong></div>
      </div>
      <div className="tarjeta explicacion">
        <h2>¿Para qué sirve este sistema?</h2>
        <p>Permite registrar los productos que se compran al por mayor, guardar las cantidades y calcular cuánto se debe pagar al proveedor. También controla el stock y genera reportes.</p>
      </div>
    </section>
  )
}
