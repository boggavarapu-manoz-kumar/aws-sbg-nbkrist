import React from "react";
import Navbar from "@/components/Navbar";
import Home from "@/components/Home";
import About from "@/components/About";
import Events from "@/components/Events";
import Team from "@/components/Team";
import GetInTouch from "@/components/GetInTouch";

const SectionDivider = () => (
  <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
    <hr className="border-t border-[#262626]" />
  </div>
);

export default function Page() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Home />
      <SectionDivider />
      <About />
      <SectionDivider />
      <Events />
      <SectionDivider />
      <Team />
      <SectionDivider />
      <GetInTouch />
    </div>
  );
}
