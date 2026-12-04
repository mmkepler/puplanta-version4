import React from 'react'
import { useEffect, useState } from 'react';
import "../styles/modal.css";
import pawsup from "../assets/paws-up.svg";
import pawsdown from "../assets/paws-down.svg";
import errorImage from "../assets/error-B9Lpt7ut.jpg"
import { userAuth } from '../lib/context/AuthContext.jsx';
import { userModal } from '../lib/context/ModalContext.jsx';
import type { MouseEvent, KeyboardEvent } from 'react';

type ModalProps = {
  onClose: () => void;
  data: {
    title: string;
    image: string | null;
    storeId: number;
    storeuuid: string;
    votes: {
      up: number,
      down: number
    };
    type: string;
  }
}

export default function Modal({onClose, data} : ModalProps) {
  const [error, setError] = useState("");
  const { session, userData, getUserData} = userAuth();
  const {updateVote} = userModal();
  const {storeId, storeuuid, votes} = data;
  const type = data.type;
  const closeModal = onClose;
  
  const handleEscape = (event : WindowEventMap["keydown"]) : void => {
    if(event.key === "Escape"){
      onClose();
    }
  };

  //check for escape to close
  useEffect(() => {
    getUserData(session.user.id);
    window.addEventListener("keydown", handleEscape);
  }, [])

  //console.log("userDataArr", userData[type])


  const handleVote = async (e : MouseEvent<HTMLButtonElement>, choice: string) => {
    e.preventDefault();
    //console.log("choice right ", `session ${session.user.id}`, `votes ${votes}`, `storeuuid ${storeuuid}`, `storeId ${storeId}`, `type ${type}`, `userData ${userData[0][type]}`)
      let results = await updateVote(session.user.id, votes, storeuuid, type, userData[type] || [], choice);
      
      if(!results || results.success === false){
        setError("There was an error submitting your vote");
      }else{
      closeModal();
      return;
      }
  }

  return (
    <div id="modal" onClick={onClose}>
      <div id="content" onClick={e => e.stopPropagation()}>
        <div id="close-div">
         <button id="modal-close" onClick={onClose}>X</button>
        </div>
        {error ? <p>{error}</p> : 
        <div>
          <h1>Vote!</h1>
          <p>How did you feel about your visit to <br/><strong>{data.title}</strong></p>
          <img id="modal-img" src={data.image || errorImage} alt={`An image of ${data.title}` || "This location's image was not found so there is a border collie jumping"}/>
          <h2 id="ratings">chose upvote or downvote</h2>
            <div id="ratings-row">
              <div>
                <p>paws up {votes.up}</p>
                <button className="paws-up paw-vote" id="up" onClick={(e) => handleVote(e, "up")}>
                  <img src={pawsup} alt="a paw icon pointing upward for a positive vote"/>
                </button>
              </div>
            <div>
              <p>paws down {votes.down}</p>
              <button className="paws-down paw-vote" id="down" onClick={(e) => handleVote(e, "down")}>
                <img src={pawsdown} alt="a paw icon pointing downward for a negative vote" />
              </button>
            </div>
            </div>
          </div>
          }
      </div>
    </div>
  )
};
