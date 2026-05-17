import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIconPng from 'leaflet/dist/images/marker-icon.png'
import markerIcon2xPng from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadowPng from 'leaflet/dist/images/marker-shadow.png'

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIconPng,
  iconRetinaUrl: markerIcon2xPng,
  shadowUrl: markerShadowPng,
})

interface LatLng {
  lat: number
  lng: number
}

function ClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function FlyToValue({ value }: { value?: LatLng }) {
  const map = useMap()
  const prevValue = useRef<LatLng | undefined>(undefined)
  useEffect(() => {
    if (value && (!prevValue.current)) {
      map.setView([value.lat, value.lng], 15)
    }
    prevValue.current = value
  }, [value, map])
  return null
}

interface MapPickerProps {
  value?: LatLng
  onChange: (lat: number, lng: number) => void
}

export default function MapPicker({ value, onChange }: MapPickerProps) {
  const defaultCenter: [number, number] = [-14.235, -51.925]

  return (
    <MapContainer
      center={value ? [value.lat, value.lng] : defaultCenter}
      zoom={value ? 15 : 4}
      style={{ height: '100%', width: '100%' }}
      attributionControl={false}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {value && <Marker position={[value.lat, value.lng]} />}
      <ClickHandler onSelect={onChange} />
      <FlyToValue value={value} />
    </MapContainer>
  )
}
