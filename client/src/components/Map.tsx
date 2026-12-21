import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Icon } from 'leaflet';
import { Link } from 'react-router-dom';
import "../styles/maps.css";
import "../styles/leaflet.css";
import markerIcon from "../assets/images/marker-icon.png";
import markerIconShadow from "../assets/images/marker-shadow.png";

const mapIcons = new Icon({
  iconUrl: markerIcon,
  shadowUrl: markerIconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

type Votes = {
  up: number;
  down: number;
};

type PopupData = {
    position: [number, number];
    title: string;
    image: string;
    address: string;
    google: string;
    id: number;
    uuid: string;
    website: string;
    votes: Votes;
    slug: string;
    type: string;
}

type MapProps = {
  data: PopupData[];
};

export default function Map({data}: MapProps) {
  return (
    <div id="map">
      <MapContainer id="map-container" center={[33.83911, -84.383283]} zoom={9} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />{data.map((el) => <Marker position={el.position} key={el.id} icon={mapIcons}>
          <Popup key={el.id}>
            <ul className="pins">
              <li className="pin-title">{el.title}</li>
              <li>{el.address.substring(0, el.address.indexOf(",") + 1)}</li>
              <li>{el.address.substring(el.address.indexOf(",") + 2)}</li>
              <li>
                <Link id="link-location" to={`/${el.type}/${el.slug}`} state={{data: el}}>Vote on this {el.type.slice(0, -1)}</Link>
              </li>
            </ul>
          </Popup>
        </Marker>)}
      </MapContainer>
    </div>
  )
}
