"use client";
import { TranslationContext } from "../App";
import React from "react";
import { MapPin, Mail, Linkedin, Github } from "lucide-react";
import Button from "./Button";
import { portfolioData } from "../data/portfolioData";
import { useLocalizedData } from "../hooks/useLocalizedData";

const Hero = () => {
  const t = React.useContext(TranslationContext);
  const { getLocalized } = useLocalizedData();
  const { about } = portfolioData;

  return (
    <div id="hero" className="flex justify-center bg-white dark:bg-[#0a0a0a] pt-16 md:pt-32 pb-12 md:pb-16 px-4 transition-colors duration-500">
      <div className="max-w-4xl w-full flex flex-col">

        {/* Profile Card Section */}
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-center justify-between text-center md:text-left">

          <div className="flex flex-col sm:flex-row gap-8 items-center">
            
            {/* Standard Profile Image for all views */}
            <div className="w-32 h-32 md:w-36 md:h-36 shrink-0 rounded-2xl overflow-hidden border-2 border-accent dark:border-accent/40 shadow-xl transition-all duration-500 hover:scale-105 group">
               <img
                  src="/my-profile-pic.png"
                  alt={about.name}
                  className="w-full h-full object-cover object-top grayscale transition-all duration-500 group-hover:grayscale-0"
                />
            </div>

            {/* Info Section */}
            <div className="flex flex-col space-y-2 items-center md:items-start">
              <h1 className="helvetica-neue text-2xl md:text-3xl font-bold tracking-tight text-primary dark:text-white">
                {about.name}
              </h1>
              <p className="text-base md:text-xl text-gray-600 dark:text-gray-400 font-medium leading-tight max-w-xs md:max-w-none">
                {getLocalized(about.role)}
              </p>
              <div className="flex items-center text-gray-500 mt-1 gap-2">
                <MapPin size={16} className="text-accent/60" />
                <span className="text-sm font-medium">{getLocalized(about.location)}</span>
              </div>
              <div className="flex items-center text-gray-600 dark:text-gray-400 mt-1 gap-2">
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse ring-2 ring-green-500/20"></span>
                <span className="text-sm font-semibold tracking-wide uppercase opacity-80">
                  {t("available") || "Available for work"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-4 w-full md:w-auto shrink-0 items-center md:items-end mt-4 md:mt-0">
            <Button href="#projects" text={t("works-btn") || "My Works"} />
            <Button text={t("cv") || "Download CV"} path="download-cv" />
          </div>
        </div>

        {/* Divider & Socials */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between border-y border-accent/20 dark:border-white/5 py-6 my-10 gap-6 sm:gap-0">
          <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400 hover:text-accent dark:hover:text-accent cursor-pointer transition-all duration-300 transform md:hover:-translate-y-0.5">
            <Mail size={18} className="text-accent/60" />
            <span className="text-sm font-medium tracking-wide">{about.email}</span>
          </div>
          <div className="flex items-center gap-6 text-gray-400 dark:text-gray-500">
            <a href={about.socials.linkedin} target="_blank" rel="noreferrer" className="hover:text-accent transition-all duration-300 hover:scale-125">
              <Linkedin size={22} />
            </a>
            <a href={about.socials.github} target="_blank" rel="noreferrer" className="hover:text-accent transition-all duration-300 hover:scale-125">
                <Github size={22} />
            </a>
          </div>
        </div>

        {/* About me Section */}
        <div className="flex flex-col gap-6 mt-2 max-w-3xl">
          <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue relative inline-block w-fit">
            {t("about-nav") || "About me"}
            <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-accent/30 rounded-full" />
          </h2>
          <div className="space-y-4">
            {(getLocalized(about.bio) || []).map((paragraph, i) => (
              <p key={i} className="text-[#333] dark:text-gray-300 leading-relaxed text-sm md:text-base opacity-90">
                  {paragraph}
              </p>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Hero;
