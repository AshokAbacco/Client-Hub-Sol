import React from "react";
import { Routes, Route } from "react-router-dom";

import NavbarTop from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/ContactUs";
import Events from "./pages/Events";
import Samples from "./pages/Samples";
import Login from "./pages/auth/Login";

import Dashboard from "./pages/Dashboard/Dashboard";
import MyProjects from "./pages/Dashboard/MyProjects";
import Reference from "./pages/Dashboard/Reference";
import UploadSamples from "./pages/Dashboard/UploadSamples";
import ProjectMembership from "./pages/Dashboard/Projectmembership";
import MembersData from "./pages/Dashboard/MembersData";
import Users from "./pages/Dashboard/users/User";

function PublicLayout({ children }) {
  return (
    <>
      <NavbarTop />
      {children}
      <Footer />
    </>
  );
}

function App() {
  return (
    <div className="text-gray-900 bg-gray-100 min-h-screen flex flex-col">
      <Routes>

        {/* Pages WITH Navbar + Footer */}
        <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
        <Route path="/events" element={<PublicLayout><Events /></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
        <Route path="/samples" element={<PublicLayout><Samples /></PublicLayout>} />
        <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />

        {/* Dashboard Pages (NO Navbar / Footer) */}
        <Route path="/dashboard" element={<Dashboard />} />
         <Route path="/my-projects" element={<MyProjects />} />
        <Route path="/references" element={<Reference />} />

        <Route path="/upload-samples" element={<UploadSamples />} />
        <Route path="/projects" element={<ProjectMembership />} />
        {/* <Route path="/references" element={<Reference />} /> */}
        <Route path="/members" element={<MembersData />} />
        <Route path="/users" element={<Users />} />

      </Routes>
    </div>
  );
}

export default App;