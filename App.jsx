import React, { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import Filters from './components/Filters.jsx'
import MapView from './components/MapView.jsx'
import Trends from './components/Trends.jsx'
import EventsTable from './components/EventsTable.jsx'
import eventsJson from './data/events.json'
import { normalizeEvents, dedupEvents, hourlySeries, zScoreSeries } from './utils/data.js'

export default function App() {
  // Load + normalize once (imported JSON)
  const all = normalizeEvents(eventsJson)
  const [raw] = useState(all)

  // Distinct facets
  const [types] = useState([...new Set(all.map(e => e.type))].sort())
  const [deviceTypes] = useState([...new Set(all.map(e => e.deviceType).filter(Boolean))].sort())
  const [regions] = useState([...new Set(all.map(e => e.region).filter(Boolean))].sort())

  const minTs = Math.min(...all.map(e => e.ts));
const maxTs = Math.max(...all.map(e => e.ts));


  // Filters
  const [start, setStart] = useState(() => dayjs().subtract(24, 'hour').toISOString())
  const [end, setEnd] = useState(() => dayjs().toISOString())
  const [selectedTypes, setSelectedTypes] = useState([])
  const [selectedDeviceTypes, setSelectedDeviceTypes] = useState([])
  const [selectedRegions, setSelectedRegions] = useState([])
  const [tagQuery, setTagQuery] = useState('')
  const [minSev, setMinSev] = useState(1)
  const [maxSev, setMaxSev] = useState(5)
  const [viewportOnly, setViewportOnly] = useState(false)
  const [bounds, setBounds] = useState(null) // {minLat,maxLat,minLon,maxLon}
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [dedup, setDedup] = useState(true)

  // Visible tab
  const [tab, setTab] = useState('map')

  // Clamp sliders so they never cross
  const setMinSevClamped = v => {
    const n = Math.max(1, Math.min(5, Number(v)))
    setMinSev(n)
    if (n > maxSev) setMaxSev(n)
  }
  const setMaxSevClamped = v => {
    const n = Math.max(1, Math.min(5, Number(v)))
    setMaxSev(n)
    if (n < minSev) setMinSev(n)
  }

  // Filtered subset
  const filtered = useMemo(() => {
    const s = dayjs(start).valueOf()
    const e = dayjs(end).valueOf()
    const tq = tagQuery.trim().toLowerCase()

    let out = raw.filter(ev =>
      ev.ts >= s && ev.ts <= e &&
      ev.severity >= minSev && ev.severity <= maxSev &&
      (selectedTypes.length === 0 || selectedTypes.includes(ev.type)) &&
      (selectedDeviceTypes.length === 0 || selectedDeviceTypes.includes(ev.deviceType ?? '')) &&
      (selectedRegions.length === 0 || selectedRegions.includes(ev.region ?? '')) &&
      (tq === '' || (ev.tags || []).some(tag => tag.toLowerCase().includes(tq)))
    )

    if (viewportOnly && bounds) {
      out = out.filter(ev =>
        ev.lat >= bounds.minLat && ev.lat <= bounds.maxLat &&
        ev.lon >= bounds.minLon && ev.lon <= bounds.maxLon
      )
    }
    if (dedup) out = dedupEvents(out, { meters: 30, minutes: 5 })
    return out.slice(0, 2000)
  }, [
    raw, start, end, minSev, maxSev, selectedTypes,
    selectedDeviceTypes, selectedRegions, tagQuery,
    viewportOnly, bounds, dedup
  ])

  const series = useMemo(() => (tab === 'trend' ? zScoreSeries(hourlySeries(filtered)) : []), [filtered, tab])
  const kpis = useMemo(() => ({
    total: filtered.length,
    anomalies: series.filter(p => p.isAnomaly).length
  }), [filtered, series])

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>Filters</h2>
        <Filters
          start={start} end={end} setStart={setStart} setEnd={setEnd}
          types={types} selectedTypes={selectedTypes} setSelectedTypes={setSelectedTypes}
          deviceTypes={deviceTypes} selectedDeviceTypes={selectedDeviceTypes} setSelectedDeviceTypes={setSelectedDeviceTypes}
          regions={regions} selectedRegions={selectedRegions} setSelectedRegions={setSelectedRegions}
          tagQuery={tagQuery} setTagQuery={setTagQuery}
          minSev={minSev} maxSev={maxSev} setMinSev={setMinSevClamped} setMaxSev={setMaxSevClamped}
          viewportOnly={viewportOnly} setViewportOnly={setViewportOnly}
          showHeatmap={showHeatmap} setShowHeatmap={setShowHeatmap}
          dedup={dedup} setDedup={setDedup}
        />
        <div className="kpis">
          <div><strong>Total</strong><div>{kpis.total}</div></div>
          <div><strong>Anomalies</strong><div>{kpis.anomalies}</div></div>
        </div>
      </aside>

      <main className="content">
        <div className="tabbar">
          <button className={tab==='map'?'active':''}  onClick={()=>setTab('map')}>Map</button>
          <button className={tab==='list'?'active':''} onClick={()=>setTab('list')}>List</button>
          <button className={tab==='trend'?'active':''} onClick={()=>setTab('trend')}>Trends</button>
        </div>

        <div className="panels">
          {tab === 'map' && (
            <MapView
              events={filtered}
              showHeatmap={showHeatmap}
              viewportOnly={viewportOnly}
              onBoundsChange={setBounds}
            />
          )}

          {tab === 'list' && <EventsTable events={filtered} />}

          {tab === 'trend' && <Trends series={series} />}
        </div>
      </main>
    </div>
  )
}
