export default function Accesos({ accesos }) {
  return <section><h1>Registro de accesos</h1><div className="tarjeta tabla-contenedor"><table><thead><tr><th>Usuario</th><th>Evento</th><th>IP</th><th>Navegador</th><th>Fecha y hora</th></tr></thead><tbody>{accesos.map((a) => <tr key={a.id}><td>{a.usuario}</td><td>{a.evento}</td><td>{a.ip}</td><td>{a.navegador}</td><td>{new Date(a.fechaHora).toLocaleString()}</td></tr>)}</tbody></table></div></section>
}
