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

  // Auto-scroll the navbar to the active item
  useEffect(() => {
    if (!isCollapsed && navRef.current) {
      const activeBtn = navRef.current.querySelector(`[data-id="${activeSection}"]`);
      if (activeBtn) {
        activeBtn.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center"
        });
      }
    }
  }, [activeSection, isCollapsed]);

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
      
      if (window.innerWidth < 768) {
        // We stay open to show the active state scroll, then close maybe?
        // User said "horizontal scrolling should be activated automatically"
        // so maybe keep it open if it's already open.
      }

      setTimeout(() => {
        isManualScroll.current = false;
      }, 800);
    }
  };

  return (
    <div className="fixed top-6 md:top-8 left-1/2 -translate-x-1/2 z-[50] navbar-pill transition-all duration-300">
      <div className="pointer-events-auto">
        {isCollapsed ? (
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-10 h-10 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md text-primary dark:text-white flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/10 shadow-lg hover:shadow-accent/20 transition-all duration-300 transform active:scale-95"
          >
            <Plus size={20} className="text-accent" />
          </button>
        ) : (
          <nav
            ref={navRef}
            className="flex items-center bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl px-2 md:px-3 py-1.5 rounded-2xl border border-accent/30 dark:border-accent/40 gap-1 md:gap-2 shadow-2xl max-w-[92vw] sm:max-w-none overflow-x-auto no-scrollbar scroll-smooth"
          >
            {/* Left Items */}
            <div className="flex items-center">
              {navItemsLeft.map((item) => (
                <button
                  key={item.id}
                  data-id={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3 md:px-4 py-2 text-[10px] md:text-xs font-bold transition-all duration-300 rounded-xl whitespace-nowrap ${
                    activeSection === item.id 
                      ? "bg-accent/10 dark:bg-accent/20 text-accent shadow-sm" 
                      : "text-gray-500 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Central Toggle Action */}
            <button 
              onClick={() => setIsCollapsed(true)}
              className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-xl bg-gray-100/50 dark:bg-white/5 text-gray-400 hover:text-accent dark:hover:text-white transition-all mx-1 shrink-0"
              title="Collapse Navbar"
            >
              <X size={16} />
            </button>

            {/* Right Items */}
            <div className="flex items-center">
              {navItemsRight.map((item) => (
                <button
                  key={item.id}
                  data-id={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3 md:px-4 py-2 text-[10px] md:text-xs font-bold transition-all duration-300 rounded-xl whitespace-nowrap ${
                    activeSection === item.id 
                      ? "bg-accent/10 dark:bg-accent/20 text-accent shadow-sm" 
                      : "text-gray-500 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            
            <div className="w-px h-5 bg-accent/20 mx-1 shrink-0" />
            
            {/* Language Selection */}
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

            {/* Theme Toggle */}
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
  );
};

export default Navbar;
