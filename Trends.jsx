import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'

export default function Trends({ series }) {
  if (series.length === 0) return <div style={{padding:12}}>No data</div>

  const [yMin, yMax] = React.useMemo(() => {
    let min = Math.min(...series.map(s=>s.count))
    let max = Math.max(...series.map(s=>s.count))
    if (min === max) { min = 0; max = max + 1 }
    return [min, max]
  }, [series])

  return (
    <div style={{ width:'100%', height: 360 }}>
      <ResponsiveContainer>
        <LineChart data={series}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" tickFormatter={t => t.slice(11,16)} />
          <YAxis domain={[yMin, yMax]} allowDecimals={false} />
          <Tooltip />
          <Line type="monotone" dataKey="count" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
