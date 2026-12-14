import React from "react";
import Navbar from "./Navbar.jsx";
import { Outlet } from "react-router-dom";
import Provider from "../context/Provider.jsx"
const AppLayout = () => {
  return (
    <div>
      <Provider>
      <Navbar />
      <main className="content">
        <Outlet />
      </main>
      </Provider>
    </div>
  );
};

export default AppLayout;
