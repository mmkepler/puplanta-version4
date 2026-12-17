import React, { useEffect } from 'react';
import supabase  from "../lib/supabase.js";
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { MouseEvent } from 'react';
import "../styles/parks.css";
import pawsup from "../assets/paws-up.svg";
import pawsdown from "../assets/paws-down.svg";
import laika from "../assets/laika_bone3.jpg";
import laika2 from "../assets/laika_bone4.webp";
import Modal from './Modal.jsx';
import Error from './Error.jsx';
import { userAuth } from "../lib/context/AuthContext.jsx";
import Loader from './Loader.jsx';

type StoreData = {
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

export default function Store() {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const el = useParams();
  const slug = el.id;
  const [modalOpen, setModalOpen] = useState(false );
  const {session, userData, getUserData} = userAuth();
  const navigate = useNavigate();

  async function getStore() {
    const { data, error } = await supabase.from("stores").select("*").eq("slug", slug).single();

    if(!data){
      setLoading(false);
      setError(true);
    }
    setStore(data);
    setLoading(false);
    if(error){
     console.log("in store component: ", error);
      setLoading(false);
      setError(true);
    }
  }

  useEffect(()=> {
    getStore();
  }, []);

  const checkSession = (e : MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if(!session){
      navigate("/signin");
    } else {
      setModalOpen(true);
    }
  };

  const handleModalClose = async () => {
  setModalOpen(false);
  await getStore();
};

/*
  Some of these elements have "park" in the id or className because this was a copy of the code
*/

const showLoader = loading || !imageReady;
const hideWhileLoading = showLoader ? {display: "none"} : undefined;
    
return (
  <div id="park-page">
    <div id="park-info">
      {modalOpen && store !== null && <Modal onClose={() => handleModalClose()} data={{title: store.title, image: store.image, storeId: store.id, storeuuid: store.uuid, votes: store.votes, type: "parks"}}/>}
      <div id="park-col">
        {error ? <Error/> : (
          <>
            {showLoader && <Loader/>}
            {store && (
              <>
                <div style={hideWhileLoading}>
                  <div className="title-holder">
                    <h1 className="title">{store.title}</h1>
                  </div>
                  <div className="image-holder">
                    {store.image ? (
                      <img id="park-image" src={store.image} alt={`image of ${store.title}`}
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
                      {store.address.slice(0, store.address.indexOf(",") + 1)}
                      <br/>
                      {store.address.slice(store.address.indexOf(",") + 1)}
                    </address>
                  </div>
                </div>

                <div style={hideWhileLoading}>
                  <div id="park-col-2">
                    <a className="park-outside-links park-website" href={store.website} rel="noopener noreferer" target="_blank">website</a>
                    <a className="park-outside-links park-directions" href={store.google} rel="noopener noreferer" target="_blank">directions</a>
                  </div>
                  <h2 id="ratings">Ratings</h2>
                  <div id="votes">
                    <div id="upvote">
                      <p>paws up {store.votes.up}</p>
                      <button className="paws-up">
                        <img src={pawsup} alt="a paw icon pointing upward for a positive vote"/>
                      </button>
                    </div>
                    <div id="downvote">
                      <p>paws down {store.votes.down}</p>
                      <button className="paws-down">
                        <img src={pawsdown} alt="a paw icon pointing downward for a negative vote" />
                      </button>
                    </div>
                  </div>
                  <button id="park-vote-button" onClick={(e) => checkSession(e)}>Vote on this store</button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  </div>
)
}
