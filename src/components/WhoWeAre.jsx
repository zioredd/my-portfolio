import React from "react";

const WhoWeAre = () => {
  return (
    <section className="flex flex-col justify-center items-center pt-4 pb-24 w-screen bg-[#F3F1EB]">
      <div className="w-[80vw] mx-auto flex flex-col items-center">
        <h3 className="text-[#B0A47F] text-[3em] avenir font-bold mb-8 text-center">
          About Me
        </h3>
        <div className="max-w-4xl space-y-6 text-center text-lg md:text-xl text-[#333] leading-relaxed">
          <p>
            Hello, I'm Zior Ezedin, a Machine Learning Engineer and Full Stack Developer with 5 years of experience in machine learning and artificial intelligence, alongside over 6 years of expertise in full stack development.
          </p>
          <p>
            My journey began with a fascination for building innovative digital solutions, leading me to create user-friendly products with seamless interfaces. I specialize in leveraging machine learning to design intelligent, robust, and effective neural models that solve complex problems in real world applications.
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre;
