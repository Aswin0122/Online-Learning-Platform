import React from 'react';
import {GoogleAuthProvider,getAuth,signInWithPopup} from "firebase/auth";
import { app } from "../firebase";
import {useDispatch} from "react-redux";
import { signinSuccess} from "../redux/user/userSlice";
import { useNavigate } from "react-router-dom";

export default function oAuth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const handleGoogleClick = async () => {
    try {
      const provider = new GoogleAuthProvider()
      const auth = getAuth(app)

      const result = await signInWithPopup(auth, provider)

      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: result.user.displayName, email: result.user.email ,photo:result.user.photoURL})
      })
      const data = await res.json();
      
      // Store user and token in localStorage
      localStorage.setItem('user', JSON.stringify(data));
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      
      dispatch(signinSuccess(data));
      navigate("/")
      
    } catch (error) {
      console.log("Could not sign in with Google:", error);
      alert('Failed to sign in with Google: ' + error.message);
    }
  }
  return (
    <button onClick={handleGoogleClick} type='button' className='bg-blue-700 text-white px-4 py-2 rounded-lg 
    uppercase hover:opacity-95'>Continue with Google</button>
  )
}
