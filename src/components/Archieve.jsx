import React, { useContext, useEffect, useState } from "react";
import Page from "./Page";
import { TranslationContext } from "../App";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import { ArrowLeft as ArrowIcon } from "lucide-react";

const Archieve = ({ projects }) => {
  const t = useContext(TranslationContext);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const history = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <Page title={t("archieve") || "Archive"} />

      <div className="min-h-screen flex flex-col bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
        <div className="max-w-4xl mx-auto px-6 flex-1 mb-12 sm:pt-[8rem] md:pt-[10rem] lg:pt-[11rem] pt-[8em]">
           {/* Back button */}
           <button
            onClick={() => history("/")}
            className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 hover:text-accent dark:hover:text-accent transition duration-200 w-fit cursor-pointer mb-8 outline-none"
          >
            <ArrowIcon size={16} />
            {t("back-home") || "Back to Home"}
          </button>

          <h1
            className="leading-tight helvetica-neue text-primary dark:text-white"
            style={{ fontSize: "clamp(2.5em, 5vw, 5em)" }}
          >
            {t("archieve") || "Archive"}
          </h1>
          <p className="text-[#333] dark:text-gray-300 text-sm mt-4 max-w-2xl leading-relaxed">
            {t("archive-desc") || "A collection of past experiments, early prototypes, and secondary projects that have shaped my journey in code and design."}
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-6">
          <hr className="border-t border-accent/20 mb-12" />
          <div
            className={
              isLargeScreen
                ? "flex flex-col gap-0"
                : "grid sm:grid-cols-2 gap-y-12 gap-x-6"
            }
          >
            {projects.map((project, i) => (
              <Card
                key={i}
                id={project.id}
                img={project.img1}
                title={project.title}
                src={project.src}
                isLargeScreen={isLargeScreen}
              />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Archieve;

const Card = ({ id, title, src, img, isLargeScreen }) => {
  const t = useContext(TranslationContext);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group"
    >
      {isLargeScreen ? (
        <a 
          href={src} 
          target="_blank" 
          rel="noreferrer"
          className="flex justify-between items-center py-8 border-b border-accent/10 hover:border-accent/40 transition-colors duration-300"
        >
          <h2 className={`text-2xl font-bold helvetica-neue transition-colors duration-300 ${isHovered ? "text-accent" : "text-primary dark:text-white"}`}>
            {title}
          </h2>
          <div className={`flex items-center gap-2 text-sm font-semibold uppercase tracking-wider transition-all duration-300 ${isHovered ? "text-accent translate-x-1" : "text-gray-400 dark:text-gray-500"}`}>
            {t("see-website") || "View Site"} →
          </div>
        </a>
      ) : (
        <a 
          href={src} 
          target="_blank" 
          rel="noreferrer"
          className="flex flex-col gap-4"
        >
          <div className="aspect-video bg-gray-50 dark:bg-white/5 flex justify-center items-center overflow-hidden rounded-xl border border-accent/10 shadow-sm">
            <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-primary dark:text-white helvetica-neue">
              {title}
            </h2>
            <p className="text-accent text-xs font-bold uppercase tracking-widest flex items-center gap-1">
              {t("see-website") || "Visit Project"} <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
            </p>
          </div>
        </a>
      )}
    </div>
  );
};
