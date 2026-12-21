import supabase  from "../lib/supabase.js";
import { useEffect, useState, } from "react";
import Map from "./Map.jsx";
import SEO from "./SEO.js";
import  "../styles/parks.css"
import { Link } from "react-router-dom";

type Votes = {
  up: number, down: number
}

type Park = {
  id: number;
  uuid: string;
  lat: number;
  lng: number;
  title: string;
  image: string;
  address: string;
  google: string;
  website: string;
  votes: Votes;
  slug: string;
};

type PopupData = Omit<Park, "lat" | "lng"> & {
  position: [number, number];
  type: "parks";
};

export default function Parks() {
  const [parks, setParks] = useState<Park[]>([])
  const [message, setMessage] = useState<string>("");
  let popupData : PopupData[] = [];

  useEffect(() => {
    getParks();
  }, []);

  async function getParks() {
    const { data, error } = await supabase.from("parks").select();
    if(error){
      setMessage(error.message);
    };
  
    setParks(data ?? []);
  }

  type tempPark = {
    position: [number, number];
    title: string;
    image: string;
    address: string;
    google: string;
    id: number;
    uuid: string;
    website: string;
    votes: {up: number, down: number};
    slug: string;
    type: "parks";
    }

   if(parks.length > 0){
    parks.forEach((item) => {
      let temp : tempPark = {
        position: [item.lat, item.lng],
        title: item.title,
        image: item.image,
        address: item.address,
        google: item.google,
        id: item.id,
        uuid: item.uuid,
        website: item.website,
        votes: item.votes,
        slug: item.slug,
        type: "parks",
        };
      
      popupData.push(temp)
    });
   }

   //sort arrays by id, not uuid, but id I gave when creating list
   parks.sort((a, b) => a.id - b.id);

  return (
    <div id="parks">
      <SEO title="Parks | Puplanta" description="Vote on Atlanta's dog parks."/>
      <Map data={popupData}></Map>
      <div id="parks-list">
        <ul id="parks-ul">
          {parks.map((el) => 
          <li key={el.id} className="park-li">
            <p className="park-name">🐾 {el.title}</p>
            <p className="address">{el.address.slice(0, el.address.indexOf(",") + 1)}</p>
            <p className="address">{el.address.slice(el.address.indexOf(",") + 1)}</p>
            <Link to={ `/parks/${el.slug}`} state={{data: el}}>Visit Park's Page to vote!</Link>
          </li>)}
        </ul>
      </div>
    </div>
  )
};
