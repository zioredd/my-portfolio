import React from "react";
import { TranslationContext } from "../App";

const Footer = () => {
  const t = React.useContext(TranslationContext);

  return (
    <footer className="w-full pt-12 md:pt-20 pb-20 md:pb-12 px-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-[10px] sm:text-sm font-semibold tracking-wide text-gray-400 dark:text-gray-500 bg-white dark:bg-[#0a0a0a] transition-colors duration-500 border-t border-accent/10">
      <p className="uppercase">{t("codeby") || "Code by Zior Ezedin"}</p>
      <div className="w-px h-3 bg-accent/20 hidden sm:block"></div>
      <p className="opacity-70">{t("version") || "2026 Edition"}</p>
    </footer>
  );
};

export default Footer;
