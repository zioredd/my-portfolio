import { useState } from "react";
import { useNavigate } from "react-router-dom";
import downright from "../assets/images/down-right.png";
import goldarrow from "../assets/images/gold-arrow.png";
import { portfolioData } from "../data/portfolioData";

const Button = ({ text, path, href, onClick, className = "" }) => {
  const navigate = useNavigate();
  const [btnHovered, setBtnHovered] = useState(false);

  // Common classes to match the 'My Works' button exactly
  const baseClasses = `
    uppercase h-[2.4em] w-fit px-8 antolia 
    flex justify-center items-center transition duration-300 
    border-[#B0A47F] border-[1px] rounded-full 
    text-[0.75em] font-bold tracking-wide whitespace-nowrap
    ${btnHovered 
      ? "bg-[#00211B] dark:bg-white text-white dark:text-[#0a0a0a] scale-y-[0.9]" 
      : "bg-transparent text-[#00211B] dark:text-gray-100"}
    ${className}
  `.replace(/\s+/g, ' ').trim();

  const content = (
    <span className="flex space-x-1.5 items-center">
      <p>{text}</p>
      <img 
        src={btnHovered ? goldarrow : downright} 
        alt="" 
        className="w-[18px] h-[18px] duration-300" 
      />
    </span>
  );

  const handleInteraction = (e) => {
    if (onClick) {
      onClick(e);
      return;
    }
    if (href) return; // Standard <a> behavior
    if (path) {
      if (path === "download-cv") return;
      navigate(path);
    }
  };

  // Special case: Dynamic CV Link (opens in new tab)
  if (path === "download-cv") {
    return (
      <a
        href={portfolioData.about.cv}
        target="_blank"
        rel="noreferrer"
        onMouseEnter={() => setBtnHovered(true)}
        onMouseLeave={() => setBtnHovered(false)}
        className={baseClasses}
        style={{ textDecoration: "none" }}
      >
        {content}
      </a>
    );
  }

  // Handle Anchor links (e.g., #projects)
  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (href.startsWith("#")) {
            e.preventDefault();
            document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
          }
          handleInteraction(e);
        }}
        onMouseEnter={() => setBtnHovered(true)}
        onMouseLeave={() => setBtnHovered(false)}
        className={baseClasses}
        style={{ textDecoration: "none" }}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      onMouseEnter={() => setBtnHovered(true)}
      onMouseLeave={() => setBtnHovered(false)}
      onClick={handleInteraction}
      className={baseClasses}
    >
      {content}
    </button>
  );
};

export default Button;
