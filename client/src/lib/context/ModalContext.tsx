import React, { createContext, useContext, type ReactNode } from "react";
import axios from "axios";
import type { ApiResponse } from "./AuthContext.jsx";

export type Votes = {
  up: number;
  down: number;
};

type ModalContextType = {
  updateVote: (
    id: string,
    locationVotes: Votes,
    storeuuid: string,
    type: string,
    userVotesArr: unknown[],
    choice: string
  ) => Promise<ApiResponse<unknown>>;
};

const ModalContext = createContext<ModalContextType | null>(null);

type ModalContextProviderProps = {
  children: ReactNode;
};

export const ModalContextProvider = ({ children }: ModalContextProviderProps) => {
  //user upvotes park/store
  //Takes in userid, the park/store's vote obj, the park/stores's uuid, type, users vote array, the direction a string either "up" or "down"
  const updateVote: ModalContextType["updateVote"] = async (
    id,
    locationVotes,
    storeuuid,
    type,
    userVotesArr,
    choice
  ) => {
    const response = await axios.post<ApiResponse<unknown>>("http://localhost:7005/api/updatevote", {
      id,
      locationVotes,
      storeuuid,
      type,
      userVotesArr,
      choice,
    });
    return response.data;
  };

  return <ModalContext.Provider value={{ updateVote }}>{children}</ModalContext.Provider>;
};

export const userModal = (): ModalContextType => {
  const context = useContext(ModalContext);

  if (context === null) {
    throw new Error("userModal must be used within ModalContextProvider");
  }
  return context;
};


/*

chaptgpt helped
import React from 'react';
import { createContext, useContext, type ReactNode } from 'react';
import axios from "axios";
import {userAuth} from "./AuthContext.jsx";

type ModalContextType = {
  updateVote: (
  id: string,
  locationVotes: [],
  storeuuid: string,
  type: string,
  userVotesArr: unknown[],
  choice: string,
  ) => Promise<unknown>
}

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