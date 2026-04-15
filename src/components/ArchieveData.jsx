import React from "react";
import Archieve from "./Archieve";
import { portfolioData } from "../data/portfolioData";

const ArchieveData = () => {
  // Pull all projects for the archive view from our centralized data source
  const projects = portfolioData.projects;

  return (
    <>
      <Archieve projects={projects} />
    </>
  );
};

export default ArchieveData;
