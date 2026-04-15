import React from "react";
import Card from "./projectCard";
import { portfolioData } from "../data/portfolioData";
import { TranslationContext } from "../App";

const Projects = () => {
    const projects = portfolioData.projects;
    const t = React.useContext(TranslationContext);

    return (
        <>
            <section id="projects" className="py-10 md:py-20 px-4 flex justify-center bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
                <div className="max-w-4xl w-full">
                    {/* Section Header */}
                    <div className="mb-12 mt-10 md:mt-16">
                        <h2 className="text-2xl font-bold text-primary dark:text-white helvetica-neue border-t border-accent/40 pt-8">
                            {t("works-grid") || "My Works"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {projects.map((project) => (
                            <Card 
                                key={project.id}
                                id={project.id} 
                                image={project.img1} 
                                title={project.title} 
                                description={project.description} 
                            />
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};

export default Projects;
