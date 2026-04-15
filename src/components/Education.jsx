import React, { useContext } from "react";
import { portfolioData } from "../data/portfolioData";
import { useLocalizedData } from "../hooks/useLocalizedData";
import { TranslationContext } from "../App";

const Education = () => {
    const education = portfolioData.education;
    const { getLocalized } = useLocalizedData();
    const t = useContext(TranslationContext);

    return (
        <section id="education" className="py-10 md:py-20 px-4 flex justify-center bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
            <div className="max-w-4xl w-full">
                {/* Section Header */}
                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue border-t border-accent/40 pt-8">
                        {t("edu-header") || "Education"}
                    </h2>
                </div>

                {/* Education Modern List */}
                <div className="flex flex-col gap-10">
                    {education.map((edu, i) => (
                        <div key={i} className="group relative pl-8 border-l-2 border-gray-100 dark:border-white/5 hover:border-accent dark:hover:border-accent transition-colors duration-300">
                            {/* Indicator on the line */}
                            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-sm bg-white dark:bg-[#0a0a0a] border-2 border-gray-100 dark:border-white/5 group-hover:border-accent transition-colors duration-300" />
                            
                            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-primary dark:text-white helvetica-neue group-hover:text-accent transition-colors duration-300">
                                        {getLocalized(edu.degree)}
                                    </h3>
                                    <p className="text-accent font-semibold text-sm tracking-wide">
                                        {getLocalized(edu.institution)}
                                    </p>
                                </div>
                                <div className="flex flex-col md:items-end">
                                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                                        {edu.period}
                                    </span>
                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                                        {getLocalized(edu.location)}
                                    </span>
                                </div>
                            </div>

                            <p className="text-sm text-[#333] dark:text-gray-300 leading-relaxed max-w-2xl">
                                {getLocalized(edu.description)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Education;
