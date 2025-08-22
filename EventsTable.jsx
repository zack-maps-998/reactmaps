import React from 'react'

export default function EventsTable({ events }) {
  if (events.length === 0) return <div style={{padding:12}}>No events in view.</div>
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Time</th><th>Type</th><th>Severity</th>
            <th>Device</th><th>Dev. Type</th><th>Region</th><th>Status</th>
            <th>Tags</th><th>Lat</th><th>Lon</th>
          </tr>
        </thead>
        <tbody>
          {events.slice(0, 1000).map(e => (
            <tr key={e.id}>
              <td>{new Date(e.ts).toLocaleString()}</td>
              <td>{e.type}</td>
              <td>{e.severity}</td>
              <td>{e.deviceId ?? '-'}</td>
              <td>{e.deviceType ?? '-'}</td>
              <td>{e.region ?? '-'}</td>
              <td>{e.status ?? '-'}</td>
              <td>{(e.tags || []).join(', ')}</td>
              <td>{e.lat.toFixed(5)}</td>
              <td>{e.lon.toFixed(5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {events.length > 1000 && <div className="note">Showing first 1000 of {events.length}</div>}
    </div>
  )
}
