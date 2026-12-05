import React, { createContext, useContext, useState, useEffect } from "react";
import type {ReactNode} from "react"
import type { Session, EmailOtpType} from "@supabase/supabase-js";
import axios from "axios";
import supabase from "../supabase.js";
import defaultImg from "../../assets/default_avatar.png";

const API_URL = "http://localhost:7005/api";

// ---------- Types ----------

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
}

export interface UserData {
  username: string;
  email: string;
  parks: unknown[] | null;
  stores: unknown[] | null;
  [key: string]: unknown;
}

interface SignInData {
  session: Session;
  [key: string]: unknown;
}

interface SignedUrlData {
  signedUrl: string;
}

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  username: string;
  userData: UserData | null;
  userDataError: string;
  getUserData: (id: string) => Promise<void>;
  signInUser: (
    email: string,
    password: string,
    token: string,
    hp: string
  ) => Promise<ApiResponse<SignInData | unknown>>;
  signUpUser: (
    email: string,
    password: string,
    username: string,
    token: string,
    hp: string
  ) => Promise<ApiResponse<unknown>>;
  signOut: () => Promise<void>;
  reqImageURL: (userId: string) => Promise<string>;
  uploadImage: (userId: string, file: File) => Promise<ApiResponse<unknown> | undefined>;
  deleteUser: (userId: string) => Promise<ApiResponse<unknown> | undefined>;
  changePass: (pass: string, oldpass: string, token: string) => Promise<ApiResponse<unknown>>;
  resetPassword: (email: string, token: string) => Promise<ApiResponse<unknown>>;
  validate: (args: { type: EmailOtpType; token: string }) => Promise<ApiResponse<unknown>>;
  resetState: () => void;
  clearAuthState: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---------- Provider ----------

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [username, setUsername] = useState<string>("");
  const [userData, setUserData] = useState<UserData | null>(null); // profile data
  const [userDataError, setUserDataError] = useState<string>("");

  // Get user profile data - whole row
  const getUserData = async (id: string): Promise<void> => {
    setUserDataError("");

    try {
      const response = await axios.post<ApiResponse<UserData | string>>(`${API_URL}/getuserdata`, { id });

      if (response.data.success === true) {
        const data = response.data.data as UserData;
        setUserData(data);
        setUsername(data.username);
      } else {
        setUserDataError(String(response.data.data));
      }
    } catch {
      setUserDataError("There was an error retrieving your user data. Please refresh");
    }
  };

  // Sign in w/ password
  const signInUser = async (
    email: string,
    password: string,
    token: string,
    hp: string
  ): Promise<ApiResponse<SignInData | unknown>> => {
    try {
      const response = await axios.post<ApiResponse<SignInData>>(`${API_URL}/signin`, {
        email,
        password,
        token,
        hp,
      });

      if (response.data.success === true) {
        const newSession = response.data.data.session;
        const { error } = await supabase.auth.setSession({
          access_token: newSession.access_token,
          refresh_token: newSession.refresh_token,
        });
        if (error) {
          console.log("Error setting session :", error);
          return { success: false, data: error };
        }
        setSession(newSession);
      }

      return response.data;
    } catch (err) {
      return { success: false, data: err };
    }
  };

  // Sign up w/ email & password
  const signUpUser = async (
    email: string,
    password: string,
    username: string,
    token: string,
    hp: string
  ): Promise<ApiResponse<unknown>> => {
    setUsername(username);

    try {
      const response = await axios.post<ApiResponse<unknown>>(`${API_URL}/signup`, {
        email,
        password,
        username,
        token,
        hp,
      });

      if (response.data.success === true) {
        return { success: true, data: response.data.data };
      }
      return { success: false, data: response.data.data };
    } catch (err) {
      return { success: false, data: err };
    }
  };

  // Reset state
  const resetState = (): void => {
    setUsername("");
    setUserData(null);
  };

  // Sign out
  const signOut = async (): Promise<void> => {
    const {
      data: { session: currentSession },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.log("session error signing out: ", sessionError.message);
      return;
    }

    if (!currentSession) {
      setSession(null);
      resetState();
      return;
    }

    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      console.log("sign out error ", error);
      return;
    }
    setSession(null);
    resetState();
  };

  /* Since I am using Supabase free tier and want to protect my usage, I am uploading images to a private storage bucket.
  It would be much easier to write code to do a private bucket, but since I can't afford to pay for all my portfolio projets
  it has to be done this way.  */
  const reqImageURL = async (userId: string): Promise<string> => {
    if (!userId) {
      return defaultImg;
    }

    const path = `${userId}/avatar`;

    try {
      const response = await axios.post<ApiResponse<SignedUrlData>>(`${API_URL}/reqimageurl`, { path });

      if (response.data.success) {
        return response.data.data.signedUrl;
      }
      return defaultImg;
    } catch {
      return defaultImg;
    }
  };

  // Upload image - server finds all with userId, deletes others, saves one, returns result
  const uploadImage = async (
    userId: string,
    file: File
  ): Promise<ApiResponse<unknown> | undefined> => {
    if (!userId || !file) {
      // need to return an error to account page
      return { success: false, data: "No file or no userId" };
    }

    const bucket = import.meta.env.VITE_SUPABASE_STORAGE as string;
    const path = `${userId}/avatar`;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    formData.append("path", path);
    formData.append("userId", userId);

    try {
      const response = await axios.post<ApiResponse<unknown>>(`${API_URL}/uploadimg`, formData);
      return response.data;
    } catch (err) {
      console.log("catch err uploadImg : ", err);
      return { success: false, data: err };
    }
  };

  // Delete user
  const deleteUser = async (userId: string): Promise<ApiResponse<unknown> | undefined> => {
    try {
      const response = await axios.post<ApiResponse<unknown>>(`${API_URL}/deleteuser`, { id: userId });
      // if image deletion doesn't work, return the failure
      if (response.data.success === false) {
        return response.data;
      }
      return response.data;
    } catch (err) {
      return { success: false, data: err };
    }
  };

  // Change password - after the email has been sent for the redirect
  const changePass = async (
    pass: string,
    oldpass: string,
    token: string
  ): Promise<ApiResponse<unknown>> => {
    if (!pass || !oldpass || !token) {
      return { success: false, data: "missing user id or pass" };
    }

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session?.access_token) {
        return { success: false, data: error || "missing session data" };
      }

      const response = await axios.post<ApiResponse<unknown>>(`${API_URL}/changepass`, {
        pass,
        oldpass,
        token,
        session: data.session.access_token,
      });
      return response.data;
    } catch (err) {
      return { success: false, data: err };
    }
  };

  const resetPassword = async (email: string, token: string): Promise<ApiResponse<unknown>> => {
    try {
      const response = await axios.post<ApiResponse<unknown>>(`${API_URL}/resetpass`, { email, token });
      return response.data;
    } catch (err) {
      return { success: false, data: err };
    }
  };

  const validate = async ({
    type,
    token,
  }: {
    type: EmailOtpType;
    token: string;
  }): Promise<ApiResponse<unknown>> => {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: token });
    if (error) {
      console.log("error in reset pass : ", error);
      return { success: false, data };
    }
    return { success: true, data };
  };

  const clearAuthState = (): void => {
    setSession(null);
    resetState();
  };

  // Listen for session change
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: current } }) => {
      if (!mounted) return;
      setSession(current);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        username,
        userData,
        userDataError,
        getUserData,
        signInUser,
        signUpUser,
        signOut,
        reqImageURL,
        uploadImage,
        deleteUser,
        changePass,
        resetPassword,
        validate,
        resetState,
        clearAuthState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const userAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("userAuth must be used within AuthContextProvider");
  }
  return context;
};


/*Chat GPT

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, AuthOtpType } from '@supabase/supabase-js';
import axios from 'axios';
import supabase from '../supabase.js';
import defaultImg from '../../assets/default_avatar.png';

type Profile = {
  id: string;
  username: string;
  [key: string]: unknown;
};

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  username: string;
  userData: Profile | null;
  userDataError: string;
  imageUrl: string | null;
  getUserData: (id: string) => Promise<void>;
  signInUser: (email: string, password: string, token: string, hp: string) => Promise<unknown>;
  signUpUser: (email: string, password: string, username: string, token: string, hp: string) => Promise<unknown>;
  signOut: () => Promise<void>;
  reqImageURL: (userId: string | null) => Promise<string>;
  uploadImage: (userId: string | null, file: File | null) => Promise<unknown>;
  deleteUser: (userId: string) => Promise<unknown>;
  changePass: (pass: string, oldpass: string, token: string) => Promise<unknown>;
  resetState: () => void;
  resetPassword: (email: string, token: string) => Promise<unknown>;
  validate: (args: { type: AuthOtpType; token: string }) => Promise<unknown>;
  clearAuthState: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthContextProviderProps = {
  children: ReactNode;
};

export const AuthContextProvider = ({ children }: AuthContextProviderProps) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [userData, setUserData] = useState<Profile | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [userDataError, setUserDataError] = useState('');

  const getUserData = async (id: string): Promise<void> => {
    setUserDataError('');

    try {
      const response = await axios.post<{
        success: boolean;
        data: Profile | string;
      }>('http://localhost:7005/api/getuserdata', { id });

      if (response.data.success && typeof response.data.data !== 'string') {
        setUserData(response.data.data);
        setUsername(response.data.data.username);
      } else if (typeof response.data.data === 'string') {
        setUserDataError(response.data.data);
      }
    } catch {
      setUserDataError('There was an error retrieving your user data. Please refresh');
    }
  };

  const signInUser = async (
    email: string,
    password: string,
    token: string,
    hp: string
  ): Promise<unknown> => {
    try {
      const response = await axios.post<Record<string, unknown>>(
        'http://localhost:7005/api/signin',
        { email, password, token, hp }
      );

      // Narrow and type the API response here to access its nested session fields.
      return response.data;
    } catch (err: unknown) {
      return { success: false, data: err };
    }
  };

  const signUpUser = async (
    email: string,
    password: string,
    username: string,
    token: string,
    hp: string
  ): Promise<unknown> => {
    setUsername(username);

    try {
      const response = await axios.post<unknown>(
        'http://localhost:7005/api/signup',
        { email, password, username, token, hp }
      );
      return response.data;
    } catch (err: unknown) {
      return { success: false, data: err };
    }
  };

  const signOut = async (): Promise<void> => {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      console.log('session error signing out: ', sessionError.message);
      return;
    }

    if (!session) {
      setSession(null);
      resetState();
      return;
    }

    const { error } = await supabase.auth.signOut({ scope: 'local' });

    if (error) {
      console.log('sign out error ', error);
      return;
    }

    setSession(null);
    resetState();
  };

  const reqImageURL = async (userId: string | null): Promise<string> => {
    const bucket = import.meta.env.VITE_SUPABASE_STORAGE;

    if (!userId) return defaultImg;

    const path = `${userId}/avatar`;
    const response = await axios.post<{
      success: boolean;
      data?: { signedUrl: string };
    }>('http://localhost:7005/api/reqimageurl', { path });

    return response.data.success && response.data.data
      ? response.data.data.signedUrl
      : defaultImg;
  };

  const uploadImage = async (
    userId: string | null,
    file: File | null
  ): Promise<unknown> => {
    const bucket = import.meta.env.VITE_SUPABASE_STORAGE;
    const path = `${userId}/avatar`;

    if (!userId || !file) {
      return { success: false, data: 'No file or no userId' };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', bucket);
    formData.append('path', path);
    formData.append('userId', userId);

    try {
      const response = await axios.post<unknown>(
        'http://localhost:7005/api/uploadimg',
        formData
      );
      return response.data;
    } catch (err: unknown) {
      console.log('catch err uploadImg : ', err);
      return { success: false, data: err };
    }
  };

  const deleteUser = async (userId: string): Promise<unknown> => {
    const response = await axios.post<unknown>(
      'http://localhost:7005/api/deleteuser',
      { id: userId }
    );
    return response.data;
  };

  const changePass = async (
    pass: string,
    oldpass: string,
    token: string
  ): Promise<unknown> => {
    if (!pass || !oldpass || !token) {
      return { success: false, data: 'missing user id or pass' };
    }

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session?.access_token) {
        return { success: false, data: error ?? 'missing session data' };
      }

      const response = await axios.post<unknown>(
        'http://localhost:7005/api/changepass',
        { pass, oldpass, token, session: data.session.access_token }
      );
      return response.data;
    } catch (err: unknown) {
      return { success: false, data: err };
    }
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const resetState = (): void => {
    setUsername('');
    setUserData(null);
  };

  const resetPassword = async (email: string, token: string): Promise<unknown> => {
    try {
      const response = await axios.post<unknown>(
        'http://localhost:7005/api/resetpass',
        { email, token }
      );
      return response.data;
    } catch (err: unknown) {
      return { success: false, data: err };
    }
  };

  const validate = async ({
    type,
    token,
  }: {
    type: AuthOtpType;
    token: string;
  }): Promise<unknown> => {
    const { data, error } = await supabase.auth.verifyOtp({ type, token });

    if (error) {
      console.log('error in reset pass : ', error);
      return { success: false, data };
    }

    return { success: true, data };
  };

  const clearAuthState = (): void => {
    setSession(null);
    resetState();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        uploadImage,
        reqImageURL,
        loading,
        signUpUser,
        signInUser,
        signOut,
        resetState,
        username,
        userData,
        getUserData,
        validate,
        changePass,
        resetPassword,
        deleteUser,
        clearAuthState,
        userDataError,
        imageUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const userAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('userAuth must be used within AuthContextProvider');
  }

  return context;
};
*/

/*

import React from 'react';
import { createContext, useContext, useState, useEffect } from 'react';
import supabase from '../supabase.js';
import defaultImg from "../../assets/default_avatar.png";
import axios from "axios";

const AuthContext = createContext();

export const AuthContextProvider = ({children}) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState(""); //just username might not need 
  const [userData, setUserData] = useState(""); //profile data
  const [imageUrl, setImageUrl] = useState(null);
  const [userDataError, setUserDataError] = useState("");

  //get user Profile data - whole row
  const getUserData = async (id) => {
    setUserDataError("");

   try {
    const response = await axios.post("http://localhost:7005/api/getuserdata", {id: id});
  
    if(response.data.success === true){
      setUserData(response.data.data);
      setUsername(response.data.data.username);
    } else {
      setUserDataError(response.data.data);
    }
   } catch(error){
      setUserDataError("There was an error retrieving your user data. Please refresh");
   }
  };

  
  //Sign in w/password
  const signInUser = async (email, password, token, hp) => {
    
   try{
    const response = await axios.post("http://localhost:7005/api/signin", {email, password, token, hp});

    if(response.data.success === true){
      console.log("sign in response : ", response.data);
      const session = response.data.data.session;
      const { error } = await supabase.auth.setSession({access_token: session.access_token, refresh_token: session.refresh_token});
      if(error){
        console.log("Error setting session :", error);
        return {success: false, data: error};
      }
      setSession(session);
    };

    return response.data;
   }catch(err){
    return {success: false, data: err};
   }
  };

  

  //Sign up w/email & password
  const signUpUser = async (email, password, username, token, hp) => {
    setUsername(username);

    try{
      const response = await axios.post("http://localhost:7005/api/signup", {email, password, username, token, hp});
      
      if(response.data.success === true){
        return {success: true, data: response.data.data};
      }
      return {success: false, data: response.data.data};
    }catch(err){
      return {success: false, data: err};
    }
  };
  

  //Sign out
  const signOut = async () => {
    const {data :{session}, error: sessionError} = await supabase.auth.getSession();

    if(sessionError){
      console.log("session error signing out: ", sessionError.message);
      return;
    }
    
    if(!session){
      setSession(null)
      resetState();
      return;
    }
    const { error } = await supabase.auth.signOut({scope: "local"});
    
    if(error){
      console.log("sign out error ", error);
      return;
    }
    setSession(null);
    resetState();
  };

  /* Since I am using Supabase free tier and want to protect my usage, I am uploading images to a private storage bucket. 
  It would be much easier to write code to do a private bucket, but since I can't afford to pay for all my portfolio projets 
  it has to be done this way.  */
  /*const reqImageURL = async (userId) => {
    const path = `${userId}/avatar`;
    const bucket = import.meta.env.VITE_SUPABASE_STORAGE;

    if(!userId){
      return defaultImg;
    };
    
    const response = await axios.post("http://localhost:7005/api/reqimageurl", {path: path});

    if(response.data.success){
      return response.data.data.signedUrl;
    } else {
      return defaultImg;
    }
  };



  //upload image - find all with userId, delete all others, save one, then upload the link to profile - return link to profile image to function
  const uploadImage = async (userId, file) => {
    const bucket = import.meta.env.VITE_SUPABASE_STORAGE;
    const path = `${userId}/avatar`;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    formData.append("path", path);
    formData.append("userId", userId);

    if (!userId || !file) {
      //need to return an error to account page
      return {success: false, data: "No file or no userId"};
    }

    try{
    const response = await axios.post("http://localhost:7005/api/uploadimg", formData);
    
    return response.data;
    } catch(err){
      console.log("catch err uploadImg : ", err);
    }
  };


  //delete user
  const deleteUser = async(userId) => {
    const response = axios.post("http://localhost:7005/api/deleteuser", {id: userId});
    // if image deletion doesn't work, return a 
    if(response.data.success === false){
      return response.data;
    }
  };


  //change Password - after the email has sent for the redirect
  const changePass = async(pass, oldpass, token) => {
  
    if(!pass || !oldpass || !token){
      return {success: false, data: "missing user id or pass"};
    };
    
    try{
      const {data, error} = await supabase.auth.getSession();

      if(error || !data.session?.access_token){
        return {success: false, data: error || "missing session data"};
      };

    const response = await axios.post("http://localhost:7005/api/changepass", {pass, oldpass, token, session: data.session.access_token});
    return response.data;
    
    }catch(err){
      return {success: false, data: err};
    };
  }

  //listen for session change
  useEffect(() => {
  let mounted = true;

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (!mounted) return;
    setSession(session);
    setLoading(false);
  });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    })

  return () => {
    mounted = false;
    sub.subscription.unsubscribe();
  }
}, []);

  
    //reset state
    const resetState = () => {
      setUsername("");
      setUserData("");
    }

    const resetPassword = async (email, token) => {
      
      try{
        const response = await axios.post("http://localhost:7005/api/resetpass", {email, token});
        return response.data;
      }catch(err){
        return {success: false, data: err};
      }
    }


    const validate = async ({type, token}) => {
        const {data, error} = await supabase.auth.verifyOtp({type, token});
        if(error){
          console.log("error in reset pass : ", error);
          return {success: false, data};
        }
        return {success: true, data};
    }

    const clearAuthState = () => {
      setSession(null);
      resetState();
    }

  return (
    <AuthContext.Provider value={{session, uploadImage, reqImageURL, loading, signUpUser, signInUser, signOut, resetState, username, userData, getUserData, validate, changePass, resetPassword, deleteUser, clearAuthState}}>{children}</AuthContext.Provider>
  )
}

export const userAuth = () => {
  return useContext(AuthContext);
};
*/