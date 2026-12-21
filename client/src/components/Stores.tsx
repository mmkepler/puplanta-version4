import supabase from "../lib/supabase.js";
import { useEffect, useState, } from "react";
import Map from "./Map.jsx";
import SEO from "./SEO.js";
import  "../styles/stores.css"
import { Link } from "react-router-dom";

type Votes = {
  up: number;
  down: number;
};
type Store = {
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

type PopupData = Omit<Store, "lat" | "lng"> & {
  position: [number, number];
  type: "stores";
};

export default function Stores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [message, setMessage] = useState<string>("");
  let popupData : PopupData[] = [];
  
  useEffect(() => {
    getStores();
  }, []);

  async function getStores() {
    const { data, error } = await supabase.from("stores").select();
    if(error){
      setMessage(error.message)
    }
    setStores(data ?? []);
  }

  

  type tempStore = {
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
    type: "stores";
    }

  if(stores.length > 0){
    stores.forEach((item) => {
      let temp : tempStore = {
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
        type: "stores",
        };
      
      popupData.push(temp);
    });
   };
      //sort arrays by id, not uuid, but id I gave when creating list
      stores.sort((a, b) => a.id - b.id);
  
  return (
    <div id="stores">
      <SEO title="Stores | Puplanta" description="Vote on Atlanta's pet stores"/>
      <Map data={popupData}></Map>
      {message && <p>{message}</p>}
      <div id="stores-list">
        <ul id="stores-ul">
          {stores.map((el) => 
          <li key={el.id} className="store-li">
            <p className="store-name">🐾 {el.title}</p>
            <p className="address">{el.address.slice(0, el.address.indexOf(",") + 1)}</p>
            <p className="address">{el.address.slice(el.address.indexOf(",") + 1)}</p>
            <Link to={ `/stores/${el.slug}`} state={{data: el}}>Visit Park's Page to vote!</Link>
          </li>
          )}
        </ul>
      </div>
      </div>
  )
}
