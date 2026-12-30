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

type SignOutResponse = { success: boolean; data: string | null };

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
  signOut: () => Promise<SignOutResponse>;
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

        console.log("sign in response data : ", response.data)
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
  const signOut = async (): Promise<SignOutResponse> => {
    const {
      data: { session: currentSession },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.log("session error signing out: ", sessionError.message);
      return {success: false, data: "session error"};
    }

    if (!currentSession) {
      setSession(null);
      resetState();
      return {success: false, data: "There is no current session"};
    }

    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      console.log("sign out error ", error);
      return {success: false, data: "Sign Out Error"};
    }
    setSession(null);
    resetState();
    return {success: true, data: null}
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

      if (response.data.success && response.data.data) {
        return response.data.data.signedUrl;
      } else {
        return defaultImg;
      }
      console.log("Reqimg data : ", response.data.data);
      return defaultImg;
    } catch (err){
      console.log("Reqimg data : ", err);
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

