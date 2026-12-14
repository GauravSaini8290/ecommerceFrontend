import axios from "axios";
import React, { useEffect } from "react";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const Profile = () => {
  useEffect(() => {
    
    const fetchProfile = async () => {
      const res = await axios.get(`${BACKEND_URL}/auth/profile`, {
        withCredentials: true,
      });
      console.log(res);
    };
    fetchProfile();
  }, []);
  return <div></div>;
};

export default Profile;
