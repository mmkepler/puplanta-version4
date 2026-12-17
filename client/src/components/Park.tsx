import React, { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import supabase  from "../lib/supabase.js";
import { useState } from 'react';
import { useParams, useNavigate} from 'react-router-dom';
import "../styles/parks.css";
import pawsup from "../assets/paws-up.svg";
import pawsdown from "../assets/paws-down.svg";
import laika from "../assets/laika_bone3.jpg";
import laika2 from "../assets/laika_bone4.webp";
import Modal from './Modal.jsx';
import Loader from "./Loader.jsx";
import Error from './Error.jsx';
import { userAuth } from "../lib/context/AuthContext.jsx";

type ParkData = {
  id: number;
  uuid: string;
  slug: string;
  title: string;
  image: string | null;
  address: string;
  website: string;
  google: string;
  votes: {
    up: number;
    down: number;
  };
};

export default function Park() {
  const [park, setPark] = useState<ParkData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const el = useParams();
  const navigate = useNavigate();
  const {session, userData, getUserData} = userAuth();
  const modalRef = useRef(null);
  
  async function getPark() {
    const { data, error } = await supabase.from("parks").select("*").eq("slug", el.id).single();
    if(!data){
      setLoading(false);
      setError(true);
    };

    setPark(data as ParkData);
    setLoading(false);
    if(error){
      console.log("There was an error", error);
      setLoading(false);
      setError(true);
      return;
    }
  }

  useEffect(()=> {
    getPark();
  }, []);

//If you aren't signed in you are redirected
  const checkSession = (e : MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if(!session){
      navigate("/signin");
    } else {
      setModalOpen(true);
    }
  }

  const handleModalClose = async () => {
  setModalOpen(false);
  await getPark();
};
  
const showLoader = loading || !imageReady;
const hideWhileLoading = showLoader ? {display: "none"} : undefined;

  return (
  <div id="park-page">
    <div id="park-info">
      {modalOpen && park !== null && <Modal onClose={() => handleModalClose()} data={{title: park.title, image: park.image, storeId: park.id, storeuuid: park.uuid, votes: park.votes, type: "parks"}}/>}
      <div id="park-col">
        {error ? <Error/> : (
          <>
            {showLoader && <Loader/>}
            {park && (
              <>
                <div style={hideWhileLoading}>
                  <div className="title-holder">
                    <h1 className="title">{park.title}</h1>
                  </div>
                  <div className="image-holder">
                    {park.image ? (
                      <img id="park-image" src={park.image} alt={`image of ${park.title}`}
                        onLoad={() => setImageReady(true)} onError={() => setImageReady(true)}/>
                    ) : (
                      <picture id="park-image">
                        <source srcSet={laika2} type="image/webp"/>
                        <img src={laika} alt="a white fluffy dog chewing a bone with the text overlayed: image unavailable."
                          onLoad={() => setImageReady(true)} onError={() => setImageReady(true)}/>
                      </picture>
                    )}
                  </div>
                  <div className="address-holder">
                    <address id="park-address">
                      {park.address.slice(0, park.address.indexOf(",") + 1)}
                      <br/>
                      {park.address.slice(park.address.indexOf(",") + 1)}
                    </address>
                  </div>
                </div>

                <div style={hideWhileLoading}>
                  <div id="park-col-2">
                    <a className="park-outside-links park-website" href={park.website} rel="noopener noreferer" target="_blank">website</a>
                    <a className="park-outside-links park-directions" href={park.google} rel="noopener noreferer" target="_blank">directions</a>
                  </div>
                  <h2 id="ratings">Ratings</h2>
                  <div id="votes">
                    <div id="upvote">
                      <p>paws up {park.votes.up}</p>
                      <button className="paws-up">
                        <img src={pawsup} alt="a paw icon pointing upward for a positive vote"/>
                      </button>
                    </div>
                    <div id="downvote">
                      <p>paws down {park.votes.down}</p>
                      <button className="paws-down">
                        <img src={pawsdown} alt="a paw icon pointing downward for a negative vote" />
                      </button>
                    </div>
                  </div>
                  <button id="park-vote-button" onClick={(e) => checkSession(e)}>Vote on this park</button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  </div>
)
};
