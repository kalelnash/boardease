import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:28px;line-height:1;transform:translate(-50%,-90%)">📍</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 26],
});

export default function MiniMap({ lat, lng }) {
  const position = [Number(lat), Number(lng)];
  return (
    <div className="h-64 w-full overflow-hidden rounded-xl">
      <MapContainer center={position} zoom={15} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={pinIcon} />
      </MapContainer>
    </div>
  );
}
