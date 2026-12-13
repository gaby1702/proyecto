export default function Historial({ pedidos, archivar, usuario }) {
  return (
    <section>
      <h1>Historial de pedidos</h1>
      <div className="tarjeta tabla-contenedor">
        <table><thead><tr><th>Fecha</th><th>Proveedor</th><th>Detalle</th><th>Total</th>{usuario.rol === 'admin' && <th>Acción</th>}</tr></thead>
          <tbody>{pedidos.map((p) => <tr key={p.id}><td>{p.fecha}</td><td>{p.proveedor}</td><td>{(p.detalles || []).map((d) => <div key={d.id}>{d.Producto?.nombre}: {d.cantidad} × Bs {d.precioUnitario}</div>)}</td><td>Bs {Number(p.total).toFixed(2)}</td>{usuario.rol === 'admin' && <td><button className="boton pequeno peligro" onClick={() => archivar(p.id)}>Archivar</button></td>}</tr>)}</tbody>
        </table>
        {pedidos.length === 0 && <p>Aún no tienes pedidos registrados.</p>}
      </div>
    </section>
  )
}
