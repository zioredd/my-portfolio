"use client";
import React from "react";
import Hero from "../components/Hero";
import Projects from "../components/Projects";
import Page from "../components/Page";
import { TranslationContext } from "../App";
import Skills from "../components/MySkills";
import WhoWeAre from "../components/WhoWeAre";
import Experience from "../components/Experience";
import Education from "../components/Education";
import Footer from "../components/Footer";
import ContactSection from "../components/ContactSection";

const Home = () => {
  const t = React.useContext(TranslationContext);

  return (
    <>
      <TranslationContext.Provider value={t}>
        <div className="bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
          <Page title={t("home-nav")} />
          <Hero />
          <Skills />
          <Experience />
          <Education />
          <Projects />
          <ContactSection />

          <Footer />
        </div>
      </TranslationContext.Provider>
    </>
  );
};

export default Home;
