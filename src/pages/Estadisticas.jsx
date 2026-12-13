import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function Estadisticas({ resumen }) {
  const datos = (resumen.grafico || []).map((item) => ({ fecha: item.fecha, total: Number(item.total) }))
  return (
    <section>
      <h1>Estadísticas</h1>
      <p>Gráfico de los montos registrados en los pedidos.</p>
      <div className="tarjeta grafico">
        {datos.length > 0 ? <ResponsiveContainer width="100%" height={320}><BarChart data={datos}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="fecha" /><YAxis /><Tooltip /><Bar dataKey="total" name="Total en Bs" /></BarChart></ResponsiveContainer> : <p>Registra pedidos para ver las estadísticas.</p>}
      </div>
    </section>
  )
}
