import React, { useContext } from "react";
import { portfolioData } from "../data/portfolioData";
import { useLocalizedData } from "../hooks/useLocalizedData";
import { TranslationContext } from "../App";

const Experience = () => {
    const experiences = portfolioData.experience;
    const { getLocalized } = useLocalizedData();
    const t = useContext(TranslationContext);

    return (
        <section id="experience" className="pb-12 md:pb-20 pt-2 px-4 flex justify-center bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
            <div className="max-w-4xl w-full">
                {/* Section Header */}
                <div className="mb-12 mt-10 md:mt-16">
                    <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue border-t border-accent/40 pt-8">
                        {t("exp-header") || "Experience"}
                    </h2>
                </div>

                {/* Experience Modern List */}
                <div className="flex flex-col gap-10">
                    {experiences.map((exp, i) => (
                        <div key={i} className="group relative pl-8 border-l-2 border-gray-100 dark:border-white/5 hover:border-accent dark:hover:border-accent transition-colors duration-300">
                            {/* Indicator on the line */}
                            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-sm bg-white dark:bg-[#0a0a0a] border-2 border-gray-100 dark:border-white/5 group-hover:border-accent transition-colors duration-300" />
                            
                            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-primary dark:text-white helvetica-neue group-hover:text-accent transition-colors duration-300">
                                        {getLocalized(exp.role)}
                                    </h3>
                                    <p className="text-accent font-semibold text-sm tracking-wide">
                                        {exp.company}
                                    </p>
                                </div>
                                <div className="flex flex-col md:items-end">
                                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                                        {exp.period}
                                    </span>
                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                                        {getLocalized(exp.location)}
                                    </span>
                                </div>
                            </div>

                            <ul className="space-y-3">
                                {(getLocalized(exp.bullets) || []).map((bullet, j) => (
                                    <li key={j} className="text-sm text-[#333] dark:text-gray-300 leading-relaxed flex items-start">
                                        <span className="mr-3 mt-1.5 w-1.5 h-1.5 rounded-sm bg-accent/30 shrink-0" />
                                        {bullet}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Experience;
