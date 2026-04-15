import React from "react";
import { Check } from "lucide-react";
import { portfolioData } from "../data/portfolioData";
import { TranslationContext } from "../App";

const MySkills = () => {
  const { frontend, backend, databases, devops } = portfolioData.skills;
  const t = React.useContext(TranslationContext);

  return (
    <>
      <section id="skills" className="flex flex-col px-4 text-left justify-center items-center">
        <div className="bg-transparent pb-10 md:pb-16 pt-10 md:pt-16 w-full flex justify-center">
          <div className="max-w-4xl w-full mx-auto flex flex-col items-start justify-between">
            <div className="mt-10 md:mt-16 mb-10 w-full">
              <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue mb-0 w-full border-t border-accent/40 pt-8">
                {t("skills-header") || "Skills"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-x-20 w-full">
              {/* Column 1: Development Core */}
              <div className="space-y-12">
                <div className="space-y-4">
                  <div className="mb-2">
                    <span className="text-primary dark:text-gray-100 helvetica-neue text-base font-bold tracking-wide">
                      {t("frontend-header") || "Frontend Development"}
                    </span>
                  </div>
                  {frontend.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check size={16} className="text-accent dark:text-[#D1C4A3] flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="mb-2">
                    <span className="text-primary dark:text-gray-100 helvetica-neue text-base font-bold tracking-wide">
                      {t("backend-header") || "Backend & APIs"}
                    </span>
                  </div>
                  {backend.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check size={16} className="text-accent dark:text-[#D1C4A3] flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2: Data & Operations */}
              <div className="space-y-12">
                <div className="space-y-4">
                  <div className="mb-2">
                    <span className="text-primary dark:text-gray-100 helvetica-neue text-base font-bold tracking-wide">
                      {t("db-header") || "Databases"}
                    </span>
                  </div>
                  {databases.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check size={16} className="text-accent dark:text-[#D1C4A3] flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="mb-2">
                    <span className="text-primary dark:text-gray-100 helvetica-neue text-base font-bold tracking-wide">
                      {t("devops-header") || "DevOps & Tools"}
                    </span>
                  </div>
                  {devops.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <Check size={16} className="text-accent dark:text-[#D1C4A3] flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                         {skill}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default MySkills;
