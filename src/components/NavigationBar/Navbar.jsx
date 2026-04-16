import React, { useState, useEffect, useRef } from "react";
import { Sun, Moon, Plus, X } from "lucide-react";
import { TranslationContext } from "../../App";
import i18n from "i18next";

const Navbar = ({ changeLang, theme, toggleTheme }) => {
  const t = React.useContext(TranslationContext);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [activeSection, setActiveSection] = useState("hero");
  const isManualScroll = useRef(false);
  const navRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const navItemsLeft = [
    { label: t("home-nav") || "Intro", id: "hero" },
    { label: t("skills") || "Skills", id: "skills" },
    { label: t("exp-header") || "Exp", id: "experience" },
  ];

  const navItemsRight = [
    { label: t("edu-header") || "Edu", id: "education" },
    { label: t("work-nav") || "Work", id: "projects" },
  ];

  const allItems = [...navItemsLeft, ...navItemsRight];

  useEffect(() => {
    if ((isMobile || !isCollapsed) && navRef.current) {
      const activeBtn = navRef.current.querySelector(`[data-id="${activeSection}"]`);
      if (activeBtn) {
        activeBtn.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center"
        });
      }
    }
  }, [activeSection, isCollapsed, isMobile]);

  useEffect(() => {
    const handleScroll = () => {
      if (isManualScroll.current) return;

      const sections = allItems.map((item) => ({
        id: item.id,
        el: document.getElementById(item.id)
      }));

      const scrollPosition = window.scrollY + 300;

      for (const section of sections) {
        if (section.el && scrollPosition >= section.el.offsetTop && scrollPosition < section.el.offsetTop + section.el.offsetHeight) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [t]);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      isManualScroll.current = true;
      setActiveSection(id);
      element.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        isManualScroll.current = false;
      }, 800);
    }
  };

  return (
    <>
      {/* Bottom Blur for Mobile Only */}
      <div className="md:hidden fixed bottom-0 left-0 w-full h-32 bg-white/5 dark:bg-[#0a0a0a]/5 backdrop-blur-md z-[45] pointer-events-none [mask-image:linear-gradient(to_top,black,transparent)]" />

      <div className="fixed bottom-4 md:top-8 md:bottom-auto left-1/2 -translate-x-1/2 z-[50] navbar-pill transition-all duration-300">
        <div className="pointer-events-auto">
          {isCollapsed && !isMobile ? (
            <button
              onClick={() => setIsCollapsed(false)}
              className="w-10 h-10 bg-white/90 md:bg-white/70 dark:bg-[#141414]/90 md:dark:bg-[#141414]/70 backdrop-blur-md text-primary dark:text-white flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/10 transition-all duration-300 transform active:scale-95"
            >
              <Plus size={20} className="text-accent" />
            </button>
          ) : (
            <nav
              ref={navRef}
              className="flex items-center bg-white/95 md:bg-white/80 dark:bg-[#0a0a0a]/95 md:dark:bg-[#0a0a0a]/80 backdrop-blur-xl px-2 md:px-3 py-1.5 rounded-2xl border border-accent/30 dark:border-accent/40 gap-1 md:gap-2 max-w-[92vw] sm:max-w-none overflow-x-auto no-scrollbar scroll-smooth"
            >
              <div className="flex items-center">
                {navItemsLeft.map((item) => (
                  <button
                    key={item.id}
                    data-id={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`px-3 md:px-4 py-2 text-[10px] md:text-xs font-bold transition-all duration-300 rounded-xl whitespace-nowrap ${
                      activeSection === item.id 
                        ? "bg-accent/10 dark:bg-accent/20 text-accent" 
                        : "text-gray-500 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setIsCollapsed(true)}
                className={`${isMobile ? 'hidden' : 'flex'} w-8 h-8 md:w-9 md:h-9 items-center justify-center rounded-xl bg-gray-100/50 dark:bg-white/5 text-gray-400 hover:text-accent dark:hover:text-white transition-all mx-1 shrink-0`}
                title="Collapse Navbar"
              >
                <X size={16} />
              </button>

              {isMobile && <div className="w-px h-4 bg-accent/20 mx-1 shrink-0" />}

              <div className="flex items-center">
                {navItemsRight.map((item) => (
                  <button
                    key={item.id}
                    data-id={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`px-3 md:px-4 py-2 text-[10px] md:text-xs font-bold transition-all duration-300 rounded-xl whitespace-nowrap ${
                      activeSection === item.id 
                        ? "bg-accent/10 dark:bg-accent/20 text-accent" 
                        : "text-gray-500 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              
              <div className="w-px h-5 bg-accent/20 mx-1 shrink-0" />
              
              <div className="flex items-center gap-1 md:gap-2 px-1 md:px-2 bg-gray-50 dark:bg-white/5 rounded-xl py-0.5 shrink-0">
                 <button 
                   onClick={changeLang("en")} 
                   className={`px-2 py-1 text-[9px] md:text-[10px] font-black rounded-lg transition-colors ${i18n.language === 'en' ? 'text-accent' : 'text-gray-400 hover:text-primary dark:hover:text-white'}`}
                 >
                   EN
                 </button>
                 <button 
                   onClick={changeLang("am")} 
                   className={`px-2 py-1 text-[9px] md:text-[10px] font-black rounded-lg transition-colors ${i18n.language === 'am' ? 'text-accent' : 'text-gray-400 hover:text-primary dark:hover:text-white'}`}
                 >
                   አማ
                 </button>
              </div>

              <button 
                onClick={toggleTheme}
                className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-accent dark:hover:text-white transition-all shrink-0"
              >
                {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              </button>
            </nav>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
