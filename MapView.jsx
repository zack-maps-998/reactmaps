import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import Map, { Source, Layer, Popup } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

export default function MapView({ events, showHeatmap }) {
  const mapRef = useRef(null)

  // Keep camera in a ref (NO setState on move)
  const viewRef = useRef({ longitude: 0, latitude: 20, zoom: 1.3, bearing: 0, pitch: 0 })

  // Force-remount the Map when heatmap changes (projection resets),
  // without losing camera (we restore it via initialViewState)
  const [mapEpoch, setMapEpoch] = useState(0)
  const fittedRef = useRef(false);
  useEffect(() => { setMapEpoch(k => k + 1) }, [showHeatmap])

  // GeoJSON for layers
  const geojson = useMemo(() => ({
    type: 'FeatureCollection',
    features: events.map(e => ({
      type: 'Feature',
      properties: {
        id: e.id, type: e.type, severity: e.severity, ts: e.ts,
        deviceId: e.deviceId ?? '-', deviceType: e.deviceType ?? '-',
        region: e.region ?? '-', status: e.status ?? '-',
        tags: (e.tags || []).join(', ')
      },
      geometry: { type: 'Point', coordinates: [e.lon, e.lat] }
    }))
  }), [events])

  // Cursor state (only update when it actually changes)
  const [cursor, setCursor] = useState('grab')
  const lastOverRef = useRef(false)
  const handleMouseMove = useCallback((e) => {
    const over = !!(e.features && e.features.length)
    if (over !== lastOverRef.current) {
      lastOverRef.current = over
      setCursor(over ? 'pointer' : 'grab')
    }
  }, [])

  // Save camera to ref (no state!)
  const handleMove = useCallback((e) => {
    viewRef.current = e.viewState
  }, [])

  // Popup (disabled in heatmap mode)
  const [popup, setPopup] = useState(null)
  const handleClick = useCallback((e) => {
    if (showHeatmap) return
    const f = e.features && e.features[0]
    if (!f) { setPopup(null); return }
    const [lon, lat] = f.geometry.coordinates
    setPopup({ lon, lat, props: f.properties })
  }, [showHeatmap])

  return (
    <Map
      key={mapEpoch}
      ref={mapRef}
      mapboxAccessToken={TOKEN}
      mapStyle="mapbox://styles/mapbox/light-v11"
      projection={showHeatmap ? 'mercator' : 'globe'}
      initialViewState={viewRef.current}                // restore camera on remount
      onMove={handleMove}                               // NO setState here
      style={{ width: '100%', height: '100%' }}
      interactiveLayerIds={showHeatmap ? [] : ['points']}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      cursor={cursor}
      onLoad={() => {
        const m = mapRef.current.getMap()
        try { if (showHeatmap) m.setFog(null); else m.setFog({}); } catch {}
      }}
    >
      <Source id="events" type="geojson" data={geojson}>
        {showHeatmap ? (
          <Layer
            id="heat"
            type="heatmap"
            paint={{
              'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 1, 2, 4, 5, 10, 8, 20, 12, 40],
              'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.3, 5, 0.8, 12, 1.2],
              'heatmap-weight': ['interpolate', ['linear'], ['get', 'severity'], 1, 0.2, 5, 1],
              'heatmap-color': [
                'interpolate', ['linear'], ['heatmap-density'],
                0, 'rgba(0,0,0,0)',
                0.2, '#2E7D32',
                0.4, '#F9A825',
                0.6, '#FB8C00',
                0.8, '#E53935',
                1, '#B71C1C'
              ],
              'heatmap-opacity': 0.9
            }}
          />
        ) : (
          <Layer
            id="points"
            type="circle"
            paint={{
              'circle-radius': 5,
              'circle-stroke-width': 1,
              'circle-stroke-color': '#ffffff',
              'circle-color': ['interpolate', ['linear'], ['get', 'severity'], 1, '#2e7d32', 3, '#f9a825', 5, '#d32f2f']
            }}
          />
        )}
      </Source>

      {popup && !showHeatmap && (
        <Popup
          longitude={popup.lon}
          latitude={popup.lat}
          anchor="bottom"
          onClose={() => setPopup(null)}
          closeOnClick={false}
        >
          <div style={{minWidth: 220}}>
            <div><strong>{popup.props.type}</strong> • sev {popup.props.severity}</div>
            <div>Device: {popup.props.deviceId} ({popup.props.deviceType})</div>
            <div>Region: {popup.props.region}</div>
            {popup.props.status && <div>Status: {popup.props.status}</div>}
            {popup.props.tags && <div>Tags: {popup.props.tags}</div>}
            <div>Time: {new Date(popup.props.ts).toLocaleString()}</div>
          </div>
        </Popup>
      )}
    </Map>
  )
}
