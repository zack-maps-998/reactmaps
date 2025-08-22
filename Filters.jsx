import React from 'react'

export default function Filters({
  start, end, setStart, setEnd,
  types, selectedTypes, setSelectedTypes,
  deviceTypes, selectedDeviceTypes, setSelectedDeviceTypes,
  regions, selectedRegions, setSelectedRegions,
  tagQuery, setTagQuery,
  minSev, maxSev, setMinSev, setMaxSev,
  viewportOnly, setViewportOnly,
  showHeatmap, setShowHeatmap,
  dedup, setDedup
}) {
  const toggle = (arr, setArr, val) => {
    setArr(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val])
  }

  return (
    <div className="filters">
      <label>Start
        <input type="datetime-local"
          value={toLocalInputValue(start)}
          onChange={e => setStart(fromLocalInputValue(e.target.value))}/>
      </label>

      <label>End
        <input type="datetime-local"
          value={toLocalInputValue(end)}
          onChange={e => setEnd(fromLocalInputValue(e.target.value))}/>
      </label>

      <div className="row-sev">
        <label>Severity {minSev} – {maxSev}</label>
        <input type="range" min="1" max="5" step="1" value={minSev} onChange={e=>setMinSev(e.target.value)} />
        <input type="range" min="1" max="5" step="1" value={maxSev} onChange={e=>setMaxSev(e.target.value)} />
      </div>

      <div>
        <div style={{fontWeight:600, marginBottom:4}}>Types</div>
        <div className="chips">
          {types.map(t => (
            <button key={t} className={selectedTypes.includes(t) ? 'chip active' : 'chip'} onClick={()=>toggle(selectedTypes,setSelectedTypes,t)} type="button">{t}</button>
          ))}
        </div>
      </div>

      <div>
        <div style={{fontWeight:600, margin:'8px 0 4px'}}>Device Types</div>
        <div className="chips">
          {deviceTypes.map(t => (
            <button key={t} className={selectedDeviceTypes.includes(t) ? 'chip active' : 'chip'} onClick={()=>toggle(selectedDeviceTypes,setSelectedDeviceTypes,t)} type="button">{t}</button>
          ))}
        </div>
      </div>

      <div>
        <div style={{fontWeight:600, margin:'8px 0 4px'}}>Regions</div>
        <div className="chips">
          {regions.map(r => (
            <button key={r} className={selectedRegions.includes(r) ? 'chip active' : 'chip'} onClick={()=>toggle(selectedRegions,setSelectedRegions,r)} type="button">{r}</button>
          ))}
        </div>
      </div>

      <label>Tags contains
        <input type="text" placeholder="e.g., stairwell, employee" value={tagQuery} onChange={e=>setTagQuery(e.target.value)} />
      </label>

      <label className="check">
        <input type="checkbox" checked={viewportOnly} onChange={e=>setViewportOnly(e.target.checked)}/>
        Viewport only
      </label>

      <label className="check">
        <input type="checkbox" checked={showHeatmap} onChange={e=>setShowHeatmap(e.target.checked)}/>
        Heatmap
      </label>

      <label className="check">
        <input type="checkbox" checked={dedup} onChange={e=>setDedup(e.target.checked)}/>
        De-duplicate (30m / 5min)
      </label>
    </div>
  )
}

function toLocalInputValue(iso) {
  const d = new Date(iso)
  const pad = (n)=>String(n).padStart(2,'0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function fromLocalInputValue(v) {
  return new Date(v).toISOString()
}
