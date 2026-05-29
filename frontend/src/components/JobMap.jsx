import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

// Fix default Leaflet icon paths broken by Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

/** Creates a custom DivIcon that shows the company logo or initials inside a circle */
function createCompanyMarker(job) {
  const company    = job.createdBy?.company || 'Co'
  const initials   = company.slice(0, 2).toUpperCase()
  const logoUrl    = job.createdBy?.companyLogo
  const avatarColor = job.createdBy?.avatarColor || '#7c3aed'

  const html = logoUrl
    ? `<div class="map-marker-logo" style="border-color:${avatarColor}">
         <img src="${logoUrl}" alt="${company}" />
       </div>`
    : `<div class="map-marker-logo" style="background:${avatarColor}; border-color:${avatarColor}">
         <span>${initials}</span>
       </div>`

  return L.divIcon({
    html,
    className: '',
    iconSize:  [44, 44],
    iconAnchor:[22, 44],
    popupAnchor:[0, -48],
  })
}

/** Fly-to helper used when a job is selected from the sidebar */
function MapFlyTo({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.flyTo(center, zoom || 13, { duration: 1.2 })
  }, [center, zoom, map])
  return null
}

const CONTRACT_COLORS = {
  CDI:        '#10b981',
  CDD:        '#f59e0b',
  Freelance:  '#8b5cf6',
  Internship: '#3b82f6',
  'Part-time':'#ec4899',
}

/**
 * JobMap — reusable map component.
 * Props:
 *   jobs         {Array}  — job objects with coordinates and createdBy populated
 *   flyTo        {[lat,lng] | null} — fly the map to this location
 *   onMarkerClick {fn}    — called with job when a marker is clicked
 *   height       {string} — CSS height (default '100%')
 *   center       {[lat,lng]} — initial center (default: Algeria)
 *   zoom         {number} — initial zoom (default: 5)
 */
export default function JobMap({
  jobs = [],
  flyTo = null,
  onMarkerClick,
  height = '100%',
  center = [28.0339, 1.6596],
  zoom   = 5,
}) {
  return (
    <div style={{ height, width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', background: '#0f0d1a' }}
        zoomControl={false}
      >
        {/* Dark styled tiles — CartoDB Dark Matter */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          maxZoom={20}
        />

        {flyTo && <MapFlyTo center={flyTo} zoom={13} />}

        {jobs.map((job) => {
          const { lat, lng } = job.coordinates || {}
          if (!lat || !lng) return null
          const contractColor = CONTRACT_COLORS[job.contractType] || '#7c3aed'

          return (
            <Marker
              key={job._id}
              position={[lat, lng]}
              icon={createCompanyMarker(job)}
              eventHandlers={{
                click: () => onMarkerClick?.(job),
              }}
            >
              <Popup className="map-popup-wrapper">
                <div className="map-popup">
                  {/* Company header */}
                  <div className="map-popup-company">
                    {job.createdBy?.companyLogo
                      ? <img src={job.createdBy.companyLogo} alt="" className="map-popup-logo" />
                      : <div className="map-popup-logo-fallback"
                             style={{ background: job.createdBy?.avatarColor || '#7c3aed' }}>
                          {(job.createdBy?.company || 'Co').slice(0, 2).toUpperCase()}
                        </div>
                    }
                    <div>
                      <div className="map-popup-company-name">{job.createdBy?.company || 'Company'}</div>
                      <div className="map-popup-location">
                        <span className="material-symbols-outlined" style={{ fontSize: 11 }}>location_on</span>
                        {job.location?.wilaya || 'Location TBD'}
                      </div>
                    </div>
                  </div>

                  {/* Job info */}
                  <div className="map-popup-title">{job.title}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    <span className="map-popup-badge" style={{ color: contractColor, borderColor: contractColor + '33', background: contractColor + '14' }}>
                      {job.contractType}
                    </span>
                    {job.sector && (
                      <span className="map-popup-badge">{job.sector}</span>
                    )}
                  </div>
                  <Link to={`/jobs/${job._id}`} className="map-popup-btn">
                    View Job →
                  </Link>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
