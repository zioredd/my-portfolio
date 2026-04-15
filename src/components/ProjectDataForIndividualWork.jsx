import React from "react";
import { TranslationContext } from "../App";
import Work from "./Work";
import { useParams } from "react-router-dom";
import { portfolioData } from "../data/portfolioData";

export const useTranslation = () => {
  return React.useContext(TranslationContext);
};

const ProjectDataForIndividualWork = () => {
  const t = useTranslation();
  const { id } = useParams();

  // Use the projects list from our centralized data source
  const projects = portfolioData.projects;

  return (
    <>
      <Work projects={projects} id={id} />
    </>
  );
};

export default ProjectDataForIndividualWork;
