import React, { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { userAuth } from "../lib/context/AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";
import "../styles/account.css";
import default_avatar from "../assets/default_avatar.png";
import loading_avatar from "../assets/loading_avatar.png";

export default function Account() {
  const { session, signOut, username, getUserData, userData, uploadImage, reqImageURL, deleteUser, clearAuthState } = userAuth();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const userId: string | undefined = session?.user?.id;
  const [error, setError] = useState<string>("");
  const [img, setImg] = useState<string>(default_avatar);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const parks: number = userData?.parks?.length ?? 0;
  const stores: number = userData?.stores?.length ?? 0;

  useEffect(() => {
    let cancelled = false;

    const loadAccountData = async (): Promise<void> => {
      if (!userId) return;

      setImg(loading_avatar);

      try {
        const [, imageUrl] = await Promise.all([
          getUserData(userId),
          reqImageURL(userId),
        ]);

        if (cancelled) return;

        setImg(imageUrl || default_avatar);
      } catch (error) {
        if (cancelled) return;

        console.error("Error loading account data:", error);
        setImg(default_avatar);
      }
    };

    loadAccountData();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const openSelector = (): void => {
    inputRef.current?.click();
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];

    if (!file || !userId) return;

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("File exceeds the max limit of 5MB. Please choose another");
      event.target.value = "";
      return;
    }

    setError("");
    setIsUploading(true);
    setImg(loading_avatar);

    try {
      // Wait for the upload to finish
      const uploadResult = await uploadImage(userId, file);

      // If your uploadImage function returns an error object
      if (uploadResult?.success === false) {
        setError(
          typeof uploadResult.data === "string"
            ? uploadResult.data
            : "Unable to upload profile image."
        );
      }

      // Get a new signed URL after the upload completes
      const newImageUrl = await reqImageURL(userId);

      // Force the browser to load the newly uploaded image
      const separator = newImageUrl.includes("?") ? "&" : "?";
      setImg(`${newImageUrl}${separator}cacheBust=${Date.now()}`);
    } catch {
      setError("Unable to upload profile image.");
      setImg(default_avatar);
    } finally {
      setIsUploading(false);

      // Allows the user to choose the same file again
      event.target.value = "";
    }
  };

  const handleSignOut = async (): Promise<void> => {
    try {
      const res = await signOut();

      if(res.success){
        navigate("/");
      }else {
        setError("There was an erorr signing out. Please try again.");
      }

    } catch(err) {
      setError("There was an erorr signing out. Please try again.");
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!userId) return;

    setError("");
    const confirmed = window.confirm("Are you sure you want to delete your account? This cannot be undone.");

    if (!confirmed) {
      return;
    }

    try {
      const res = await deleteUser(userId);

      if (res?.success === false) {
        setError(typeof res.data === "string" ? res.data : "Unable to delete account.");
        return;
      }
      //open modal window
      clearAuthState();
      navigate("/");
    } catch (err){
      setError("Unable to delete account.");
    }
  };

  return (
    <main id="account">
      <h1>Account Info</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <div id="bg">
      <div className="pfp-holder">
        <input id="pfp-input" ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFileChange}/>
        <img className="pfp-image" src={img} alt={`Profile picture of ${username || "user"}`} onError={() => setImg(default_avatar)} fetchPriority="high"/>
        <button type="button" className="pfp-btn" onClick={openSelector} disabled={isUploading}>
          +
        </button>
      </div>
      <div id="bottom">
      <h2>Welcome <span className="leckerli" id="person">{username}</span></h2>
      <p id="user">
        <svg className="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Email address">
          <path fill="#800080" d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 2v.5l8 5.3 8-5.3V7H4Zm16 10V9.9l-7.4 4.9a1 1 0 0 1-1.1 0L4 9.9V17h16Z"/>
        </svg>
        {userData?.email}</p>
      </div>
      </div>

      <div>
        <h3>You have voted on:</h3>
        <div>
        <span id="parks-display">{parks} {parks === 1 ? "park" : "parks"} </span>
        <span> and </span>
        <span id="stores-display">{stores} {stores === 1 ? "store" : "stores"} </span>
        </div>
      </div>

      <div>
        <h3>Would you like to?</h3>
        <ul id="account-list">
          <li> 
            <svg className="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Lock">
              <path fill="#800080" d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2ZM10 6a2 2 0 0 1 4 0v2h-4V6Zm7 13H7v-9h10v9Z"/>
              <path fill="#800080" d="M12 12a2 2 0 0 0-1 3.73V17h2v-1.27A2 2 0 0 0 12 12Z"/>
            </svg>
            <Link id="change-pass" to="/password-reset">Change Password</Link>
          </li>

          <li>
            <svg className="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Privacy policy">
              <path fill="#800080" d="M12 2 3.5 5v6.2c0 5.1 3.5 9.8 8.5 11.3 5-1.5 8.5-6.2 8.5-11.3V5L12 2Z"/>
              <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m8.5 12.2 2.3 2.3 4.8-5"/>
            </svg> <Link to="/privacy" id="privacy-link">Privacy Policy</Link>
          </li>

          <li>
            <button onClick={handleSignOut} id="acc-signout" className="account-function">
            <svg className="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Sign out">
              <path fill="#800080" d="M10 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7v-2h7V5h-7V3Z"/>
              <path fill="#800080" d="m11 7 5 5-5 5v-3H3v-4h8V7Z"/>
            </svg> Sign out
            </button>
          </li>

          <li>
            <button onClick={handleDelete} id="del-user" className="account-function">
            <svg className="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Trash can">
              <path fill="#800080" d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Zm3 2v8h2v-8H9Zm4 0v8h2v-8h-2Z"/>
            </svg>
              Delete Account
              </button>
          </li>
  
        </ul>
        </div>
      <p className="warning">
        Please keep in mind this is a portfolio project and not a real
        website. Accounts will be deleted every three months to save space.
      </p>
    </main>
  );
}