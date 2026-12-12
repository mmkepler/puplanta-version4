import React from 'react'
import { useEffect, useState } from 'react';
import "../styles/modal.css";
import pawsup from "../assets/paws-up.svg";
import pawsdown from "../assets/paws-down.svg";
import errorImage from "../assets/error.jpg"
import { userAuth } from '../lib/context/AuthContext.jsx';
import { userModal } from '../lib/context/ModalContext.js';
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

  const userId = session?.user?.id;

  //check for escape to close
  useEffect(() => {
    if(!userId) return;
    getUserData(userId);
    window.addEventListener("keydown", handleEscape);
  }, [])

  //console.log("userDataArr", userData[type])


  const handleVote = async (e: MouseEvent<HTMLButtonElement>, choice: string) => {
  e.preventDefault();

  // Read and check the id inside this function so TypeScript knows it's a string below
  const currentUserId = session?.user?.id;
  if (!currentUserId) {
    setError("You need to be signed in to vote");
    return;
  }

  // userData can be null, and indexing it by a string gives `unknown`
  const userVotes = userData?.[type];
  const userVotesArr: unknown[] = Array.isArray(userVotes) ? userVotes : [];

  const results = await updateVote(currentUserId, votes, storeuuid, type, userVotesArr, choice);

  if (!results.success) {
    setError("There was an error submitting your vote");
    return;
  }
  closeModal();
};

  return (
    <div id="modal" onClick={onClose}>
      <div id="content" onClick={e => e.stopPropagation()}>
        <div id="close-div">
         <button id="modal-close" onClick={onClose}>X</button>
        </div>
        {error ? <p id="error">{error}</p> : 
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
