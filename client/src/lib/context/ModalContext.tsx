import React from 'react';
import { createContext, useContext, type ReactNode } from 'react';
import axios from "axios";
import {userAuth} from "./AuthContext.jsx";


type UpdateVoteResult =
  | { success: true }
  | { success: false; data: unknown[] };

type ModalContextType = {
  updateVote: (
    id: string,
    locationVotes: { up: number; down: number },
    storeuuid: string,
    type: string,
    userVotesArr: unknown[],
    choice: string
  ) => Promise<UpdateVoteResult>;
};



const ModalContext = createContext<ModalContextType | null>(null);

type ModalContextProviderProps = {
  children: ReactNode;
}

export const ModalContextProvider = ({children} : ModalContextProviderProps) => {
 const { session, userData, getUserData } = userAuth();
 const userId = userData?.id;


  //user upvotes park/store
  //Takes in userid, the park/store's vote obj, the park/stores's uuid, type, users vote array, the close function, the direction a string either "up" or "down"
  const updateVote: ModalContextType["updateVote"] = async (id, locationVotes, storeuuid, type, userVotesArr, choice) => {
    const response = await axios.post<UpdateVoteResult>("http://localhost:7005/api/updatevote", {id, locationVotes, storeuuid, type, userVotesArr, choice});
    return response.data;
  }

  return (
    <ModalContext.Provider value={{updateVote}}>{children}</ModalContext.Provider>
  )
}

export const userModal = () => {
  const context = useContext(ModalContext);

  if (context === null) {
    throw new Error('userModal must be used within ModalContextProvider');
  }

  return context;
}


/*
import React from 'react';
import { createContext, useContext } from 'react';
import axios from "axios";
import {userAuth} from "./AuthContext.jsx";
const ModalContext = createContext();



export const ModalContextProvider = ({children}) => {
 const { session, userData, getUserData } = userAuth();
 const userId = userData?.id;

  //user upvotes park/store
  //Takes in userid, the park/store's vote obj, the park/stores's uuid, type, users vote array, the close function, the direction a string either "up" or "down"
  const updateVote = async (id, locationVotes, storeuuid, type, userVotesArr, choice) => {
    const response = await axios.post("http://localhost:7005/api/updatevote", {id, locationVotes, storeuuid, type, userVotesArr, choice});
    return response.data;
  }

  return (
    <ModalContext.Provider value={{updateVote}}>{children}</ModalContext.Provider>
  )
}

export const userModal = () => {
  return useContext(ModalContext);
}



*/