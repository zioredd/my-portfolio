import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TranslationContext } from "../App";
import { useLocalizedData } from "../hooks/useLocalizedData";

const Card = ({ id, title, image, description }) => {
  const t = React.useContext(TranslationContext);
  const { getLocalized } = useLocalizedData();
  const history = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <div
        className="capitalize cursor-pointer group"
        onClick={() => history(`/projects/${id}`)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="overflow-hidden rounded-xl border border-gray-300/60 dark:border-white/10 shadow-sm transition-colors duration-500 bg-gray-50 dark:bg-white/5">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 transform-gpu group-hover:scale-105 group-hover:opacity-90"
          />
        </div>
        <div className="pt-4 pb-2 flex flex-col gap-1">
          <h3 className="text-primary dark:text-accent font-bold text-lg helvetica-neue tracking-wide">
            {title}
          </h3>
          {description && (
            <p className="text-[#333] dark:text-gray-300 text-sm leading-relaxed line-clamp-2">
              {getLocalized(description)}
            </p>
          )}
          <span className="text-xs font-semibold tracking-wide uppercase mt-1 text-accent flex items-center gap-1">
            {t("more-info") || "View Details"} 
            <span className="transition-transform duration-300 group-hover:translate-x-1.5 ml-0.5">→</span>
          </span>
        </div>
      </div>
    </>
  );
};

const Videoo = ({ id, title, video }) => {
  const t = React.useContext(TranslationContext);
  const history = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div
      className="cursor-pointer"
      onClick={() =>
        history(`/projects/${id.toLowerCase().replace(/\s/g, "")}`)
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="overflow-hidden">
        <video
          src={video}
          muted
          autoPlay
          loop
          className="w-full h-full transition-transform duration-700 transform-gpu hover:scale-110 hover:opacity-[90%]"
        ></video>
      </div>
      <div className="py-6 bg-primary flex flex-col justify-center items-center">
        <h1
          className="text-accent"
          style={{ fontSize: "clamp(1.75em, 2.3vw, 2.5em)" }}
        >
          {title}
        </h1>
        <p className={`text-[#EDEAE0] ${isHovered && "text-[#C09A6A]"}`}>
          {t("more-info")}
        </p>
      </div>
    </div>
  );
};

export default Card;
export { Videoo };
