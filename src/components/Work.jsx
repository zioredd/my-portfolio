import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Page from "./Page";
import Button from "./Button";
import Footer from "./Footer";
import { TranslationContext } from "../App";
import { ArrowLeft } from "lucide-react";
import { useLocalizedData } from "../hooks/useLocalizedData";

const Work = ({ projects, id }) => {
  const t = React.useContext(TranslationContext);
  const { getLocalized } = useLocalizedData();
  const history = useNavigate();

  const fp = projects.filter(
    (project) => project.id.toLowerCase().replace(/\s/g, "") === id
  );

  const filteredProject = fp[0];

  if (!filteredProject) return null;

  return (
    <>
      <Page title={filteredProject.title} />
      <div className="bg-white dark:bg-[#0a0a0a] min-h-screen flex flex-col text-primary dark:text-white transition-colors duration-500 pt-12 md:pt-28">
        <div className="max-w-4xl mx-auto px-6 flex-1 flex flex-col space-y-12 pb-32">

          {/* Back button */}
          <button
            onClick={() => {
              history("/");
              setTimeout(() => {
                const projectsSection = document.getElementById("projects");
                if (projectsSection) {
                  projectsSection.scrollIntoView({ behavior: "smooth" });
                }
              }, 100);
            }}
            className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 hover:text-accent dark:hover:text-accent transition duration-200 w-fit cursor-pointer outline-none"
          >
            <ArrowLeft size={16} />
            {t("back") || "Back to Projects"}
          </button>

          {/* Heading */}
          <div className="flex flex-col space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-primary dark:text-white tracking-wide helvetica-neue">
              {filteredProject.title}
            </h1>
            <p className="text-[#333] dark:text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl">
              {getLocalized(filteredProject.context)}
            </p>
          </div>

          {/* Hero Thumbnail */}
          <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-accent/30 dark:border-accent/20">
            <img src={filteredProject.img1} className="w-full h-auto object-cover" alt="Primary Screenshot" />
          </div>

          {/* Buttons */}
          <div className="flex flex-row gap-4 pt-2 flex-wrap">
            <a href={filteredProject.github || "https://github.com/zioredd"} target="_blank" rel="noreferrer">
              <Button text="GitHub" path="" />
            </a>
            <a href={filteredProject.src} target="_blank" rel="noreferrer">
              <Button text={t("visit") || "Live Site"} path="" />
            </a>
          </div>

          {/* Details Section */}
          <div className="flex flex-col space-y-5 pt-8 max-w-3xl border-t border-accent/20">
            <h2 className="text-xl font-bold text-primary dark:text-white helvetica-neue">
              {t("why-header") || "Project Focus"} {filteredProject.title}
            </h2>
            <p className="text-[#333] dark:text-gray-300 text-sm leading-relaxed font-medium">
               {getLocalized(filteredProject.responsive)}
            </p>
          </div>

          {/* More Screenshots */}
          <div className="flex flex-col space-y-8 pt-10">
            <h2 className="text-xl font-bold text-primary dark:text-white helvetica-neue mb-0">
              {t("screens") || "Visuals"}
            </h2>
            <div className="flex flex-col space-y-16">
              {[filteredProject.img2, filteredProject.img3, filteredProject.img4].map((img, idx) => (
                <div key={idx} className="w-full overflow-hidden border border-accent/20 shadow-xl rounded-2xl bg-gray-50 dark:bg-white/5">
                  <img src={img} className="w-full h-auto object-cover" alt={`Screenshot ${idx + 2}`} />
                </div>
              ))}
            </div>
          </div>

        </div>
        <Footer />
      </div>
    </>
  );
};

export default Work;
