// Assets for Projects
import mellaHome from "../assets/mella/mellaHome.png";
import mellaTwo from "../assets/mella/mella2.jpeg";
import mellaMobile1 from "../assets/mella/mobile.jpeg";
import mellaContact from "../assets/mella/mellaContact.jpeg";
import constantineMac from "../assets/constantine/constantine1.jpeg";
import constantineHome from "../assets/constantine/constantineHome.png";
import constantineIphone1 from "../assets/constantine/constantineIphone1.jpeg";
import constantineIphone2 from "../assets/constantine/constantineIphone2.jpeg";
import tanyaDesk from "../assets/tanya/tanyaDesk.jpeg";
import tanyaHome from "../assets/tanya/tanyaHome.png";
import tanyaIphone1 from "../assets/tanya/tanyaIphone1.jpeg";
import tanyaIphone2 from "../assets/tanya/tanyaIphone2.jpeg";
import graceHome from "../assets/grace/graceHome.png";
import graceDesk from "../assets/grace/graceDesk.jpeg";
import graceIphone1 from "../assets/grace/graceIphone1.jpeg";
import graceIphone2 from "../assets/grace/graceIphone2.jpeg";
import ytHome from "../assets/yt/ytHome.png";
import ytDesk from "../assets/yt/ytDesk.jpeg";
import ytIphone1 from "../assets/yt/ytIphone1.jpeg";
import ytIphone2 from "../assets/yt/ytIphone2.jpeg";
import aladiaMain from "../assets/aladia/aladiaMain.png";
import aladiaIphone1 from "../assets/aladia/aladiaIphone1.png";
import aladiaIphone2 from "../assets/aladia/aladiaIphone2.png";
import aladiaDesk from "../assets/aladia/aladiaDesk.png";

export const portfolioData = {
  about: {
    name: "Zior Ezedin",
    role: {
      en: "Machine Learning Engineer & Full Stack Developer",
      am: "የማሽን ለርኒንግ መሃንዲስ እና የዌብ አልሚ"
    },
    location: {
      en: "Addis Ababa, Ethiopia",
      am: "አዲስ አበባ፣ ኢትዮጵያ"
    },
    bio: {
      en: [
        "Hello, I'm Zior Ezedin, a Machine Learning Engineer and Full Stack Developer with 5 years of experience in machine learning and artificial intelligence, alongside over 6 years of expertise in full stack development.",
        "My journey began with a fascination for building innovative digital solutions, leading me to create user-friendly products with seamless interfaces. I specialize in leveraging machine learning to design intelligent, robust, and effective neural models that solve complex problems in real world applications."
      ],
      am: [
        "ሰላም፣ እኔ ዚኦር ኢዘዲን እባላለሁ። የማሽን ለርኒንግ መሐንዲስ እና የዌብ አልሚ ስሆን፣ በማሽን ለርኒንግ እና አርቴፊሻል ኢንተለጀንስ (AI) ዘርፍ የአምስት ዓመት ልምድ፣ እንዲሁም በዌብ ልማት ዘርፍ ከስድስት ዓመት በላይ ልምድ አለኝ።",
        "ጉዞዬ የጀመረው ፈጠራ የታከለባቸው ዲጂታል መፍትሄዎችን ለመገንባት በነበረኝ ፍላጎት ሲሆን፣ ይህም እንከን የለሽ በይነገጽ ያላቸው እና ለጥቅም ምቹ የሆኑ ምርቶችን እንድፈጥር መርቶኛል። የማሽን ለርኒንግን በመጠቀም፣ በተግባራዊ ዓለም ውስጥ ያጋጠሙ ውስብስብ ችግሮችን የሚፈቱ ብልህ፣ ጠንካራ እና ውጤታማ ኒውራል ሞዴሎችን በመንደፍ ላይ ልዩ ችሎታ አለኝ።"
      ]
    },
    email: "zior.ered1@gmail.com",
    phone: "+(251) 987-370-536",
    socials: {
      linkedin: "https://www.linkedin.com/in/zior-ezedin-b283b7234/",
      github: "https://github.com/zioredd",
      instagram: "https://www.instagram.com/zior.ju/"
    },
    cv: "https://docs.google.com/document/d/1OYlXL_p_29RoNzJzPZe53cSAEqXJpFk1MMFo1iqSFpE/export?format=pdf"
  },

  skills: {
    frontend: ["HTML5, CSS3 (Flexbox, Grid, Animations)", "JavaScript (ES6+, DOM Manipulation, Async/Await)", "React.js (Hooks, Context API, Redux)", "Next.js (SSR, Static Site Generation, API Routes)", "Tailwind CSS (Utility-First, Responsive Design)"],
    backend: ["Node.js (Event Loop, Streams, Clusters)", "Express.js (RESTful APIs, Middleware)", "NestJS (Modular Architecture, Microservices)", "TypeScript (Type Safety, Generics, Decorators)", "MuleSoft (API Design, Integration)"],
    databases: ["PostgreSQL (Schema Design, Indexing)", "MongoDB (Aggregation, Replication)", "MySQL (Joins, Transactions)", "Redis (Caching, Pub/Sub)", "Oracle DB (PL/SQL, Performance)"],
    devops: ["Docker (Containers, Compose)", "Git & GitHub (Branching, Actions)", "Jenkins (CI/CD Pipelines)", "AWS (EC2, S3, Lambda)", "Google Cloud Platform (GCP)"]
  },

  experience: [
    {
      company: "SingularityNET",
      role: {
        en: "Machine Learning Engineer",
        am: "የማሽን ለርኒንግ መሃንዲስ"
      },
      period: "Feb 2025 - Present",
      location: {
        en: "Remote, Amsterdam, Netherlands",
        am: "ከቤት ሆኖ፣ አምስተርዳም፣ ኔዘርላንድስ"
      },
      bullets: {
        en: [
          "Designed and implemented a syntax tree reduction library for MOSES, improving data processing performance and enabling faster experimentation in large-scale AI systems.",
          "Optimized complex MeTTa codebases using non-deterministic execution strategies, reducing runtime by 35% and improving overall system throughput.",
          "Developed and maintained Hyperon language wrappers, enabling seamless integration of symbolic and neural AI components.",
          "Collaborated with distributed research teams to improve system reliability, performance, and usability of AGI-focused tooling."
        ],
        am: [
          "ለ MOSES የሲንታክስ ዛፍ ቅነሳ ላይብረሪ ነድፌ ሥራ ላይ አውያለሁ፣ ይህም የውሂብ ማቀነባበሪያ አፈጻጸምን በማሻሻል በከፍተኛ ደረጃ AI ሲስተሞች ውስጥ ፈጣን ሙከራዎችን አስችሏል።",
          "ያልተወሰነ የአፈጻጸም ስልቶችን (non-deterministic execution) በመጠቀም ውስብስብ የMeTTa ኮድ ቤዝዎችን አመቻችቻለሁ፣ ይህም የአሂድ ጊዜን በ 35% በመቀነስ አጠቃላይ የሲስተሙን የውጤት መጠን አሻሽሏል።",
          "ሲምቦሊክ እና ኒውራል AI ክፍሎችን ያለምንም እንከን ለማቀናጀት የሚያስችሉ የHyperon ቋንቋ መጠቅለያዎችን (wrappers) አዘጋጅቻለሁ እና ተንከባክቤያለሁ።",
          "በAGI ላይ ያተኮሩ መሣሪያዎችን አስተማማኝነት፣ አፈጻጸም እና ጥቅም ለማሻሻል ከተለያዩ የጥናት ቡድኖች ጋር በትብብር ሰርቻለሁ።"
        ]
      }
    },
    {
      company: "iCog Labs",
      role: {
        en: "Machine Learning Engineer",
        am: "የማሽን ለርኒንግ መሃንዲስ"
      },
      period: "Sep 2024 - Nov 2025",
      location: {
        en: "Addis Ababa, Ethiopia",
        am: "አዲስ አበባ፣ ኢትዮጵያ"
      },
      bullets: {
        en: [
          "Conducted applied research in Active Inference and Predictive Coding to enhance reasoning and decision-making capabilities in AI agents, resulting in a 15% improvement in task success rate in simulations.",
          "Reimplemented the OpenPsi architecture, enabling more human-like cognitive behavior in autonomous agents and reducing computational overhead by 20%.",
          "Mentored and onboarded 3 junior engineers and interns, improving team productivity and reducing ramp-up time by 25%.",
          "Designed and deployed ML pipelines for agent simulation experiments, improving reproducibility and accelerating experimentation cycles by 30%.",
          "Developed data preprocessing and feature engineering workflows for multi-modal datasets, reducing training time by 15% while maintaining model accuracy."
        ],
        am: [
          "በAI ወኪሎች ውስጥ ያለውን የማመዛዘን እና የውሳኔ አሰጣጥ ችሎታን ለማሳደግ በActive Inference እና Predictive Coding ላይ የተተገበሩ ምርምሮችን አድርጌያለሁ፣ ይህም በሲሙሌሽን ውስጥ 15% የተግባር ስኬት መሻሻል አስገኝቷል።",
          "የOpenPsi አርክቴክቸርን ዳግም በመገንባት፣ በራስ ገዝ ወኪሎች ውስጥ የበለጠ ሰው መሰል የእውቀት ባህሪን እንዲኖራቸው ያስቻለ እና የኮምፒዩቲንግ ወጪን በ 20% ቀንሷል።",
          "3 ጀማሪ መሃንዲሶችን እና ተለማማጆችን በማሰልጠን የቡድን ምርታማነትን አሻሽያለሁ እና የመለማመጃ ጊዜን በ 25% ቀንሻለሁ።",
          "ለወኪል ሲሙሌሽን ሙከራዎች የML ፓይፕላይን ነድፌ ተግባራዊ አድርጌያለሁ፣ ይህም ሙከራዎችን የመድገም እድልን አሻሽሏል እና የሙከራ ዑደቶችን በ 30% አፋጥኗል።",
          "ለተለያዩ የመረጃ አይነቶች (multi-modal datasets) የውሂብ ቅድመ-ማቀነባበሪያ እና የባህሪ ምህንድስና ስልቶችን አዘጋጅቻለሁ፣ ይህም ሞዴሉን ለማሰልጠን የሚፈጀውን ጊዜ በ 15% ቀንሷል።"
        ]
      }
    },
    {
      company: "iCog Labs",
      role: {
        en: "Machine Learning Intern",
        am: "የማሽን ለርኒንግ ተለማማጅ"
      },
      period: "Apr 2024 - Sep 2024",
      location: {
        en: "Addis Ababa, Ethiopia",
        am: "አዲስ አበባ፣ ኢትዮጵያ"
      },
      bullets: {
        en: [
          "Assisted in developing reinforcement learning models and experimental AI systems.",
          "Contributed to internal research projects in predictive coding and agentic AI."
        ],
        am: [
          "የሪኢንፎርስመንት ለርኒንግ ሞዴሎችን እና የሙከራ AI ሲስተሞችን በማዘጋጀት ረድቻለሁ።",
          "በPredictive Coding እና Agentic AI ላይ ለሚደረጉ የውስጥ ምርምር ፕሮጀክቶች አስተዋፅዖ አድርጌያለሁ።"
        ]
      }
    },
    {
      company: "Space Science Society",
      role: {
        en: "React Developer",
        am: "ሪያክት አልሚ"
      },
      period: "Jan 2019 - Feb 2021",
      location: {
        en: "Addis Ababa, Ethiopia",
        am: "አዲስ አበባ፣ ኢትዮጵያ"
      },
      bullets: {
        en: [
          "Built responsive web applications using React and modern JavaScript frameworks.",
          "Implemented user interface designs with focus on accessibility and performance.",
          "Integrated APIs and managed state using Redux and Context API.",
          "Optimized application performance resulting in 40% faster load times."
        ],
        am: [
          "ሪያክትን እና ዘመናዊ የጃቫ ስክሪፕት ፍሬምወርኮችን በመጠቀም ምላሽ ሰጪ የድረ-ገጽ መተግበሪያዎችን ገንብቻለሁ።",
          "ለተደራሽነት እና አፈጻጸም ትኩረት በመስጠት የተጠቃሚ በይነገጽ (UI) ንድፎችን ተግባራዊ አድርጌያለሁ።",
          "ኤፒአይዎችን (APIs) አቀናጅቻለሁ እና በRedux እና Context API በመጠቀም ሁኔታዎችን መቆጣጠር ችያለሁ።",
          "የመተግበሪያ አፈጻጸምን በማሻሻል ድረ-ገጹን ለመጫን የሚፈጀውን ጊዜ በ 40% ቀንሻለሁ።"
        ]
      }
    }
  ],

  education: [
    {
      institution: {
        en: "Addis Ababa Science and Technology University",
        am: "አዲስ አበባ ሳይንስ እና ቴክኖሎጂ ዩኒቨርሲቲ"
      },
      degree: {
        en: "BSc in Software Engineering",
        am: "በሶፍትዌር ኢንጂነሪንግ የመጀመሪያ ዲግሪ"
      },
      period: "2019 - 2024",
      location: {
        en: "Addis Ababa, Ethiopia",
        am: "አዲስ አበባ፣ ኢትዮጵያ"
      },
      description: {
        en: "Dedicated five years to mastering software engineering principles, with a heavy focus on advanced algorithms, machine learning research, and cloud-native application development.",
        am: "ለአምስት ዓመታት የሶፍትዌር ኢንጂነሪንግ መርሆዎችን በመማር፣ በላቁ ስልተ-ቀመሮች (algorithms)፣ በማሽን ለርኒንግ ምርምር እና በክላውድ-ተኮር መተግበሪያ ልማት ላይ ከፍተኛ ትኩረት ሰጥቻለሁ።"
      }
    }
  ],

  projects: [
    {
      id: "01",
      title: "Mella Marketing",
      src: "https://mellamarketing.netlify.app/",
      img1: mellaHome,
      img2: mellaTwo,
      img3: mellaMobile1,
      img4: mellaContact,
      description: {
        en: "A marketing platform built for brand growth — clean UI, seamless UX, and full-stack precision.",
        am: "ለብራንድ ዕድገት የተገነባ የማርኬቲንግ መድረክ - ንጹህ UI፣ እንከን የለሽ UX እና ሙሉ የዌብ ልማት ጥራት።"
      },
      context: {
        en: "Developed to provide small businesses with a powerful yet accessible marketing dashboard.",
        am: "ለአነስተኛ ንግዶች ጠንካራ ሆኖም ግን በቀላሉ የሚደረስ የማርኬቲንግ ዳሽቦርድ ለማቅረብ የተገነባ።"
      },
      responsive: {
        en: "Built with a mobile-first approach ensuring full functionality across all screen sizes.",
        am: "በሁሉም የኮምፒውተር እና ስልክ አይነቶች ላይ ሙሉ ለሙሉ እንዲሰራ ተደርጎ የተገነባ።"
      }
    },
    {
      id: "02",
      title: "Grace Foundation",
      src: "https://biebsm-org.vercel.app/",
      img1: graceHome,
      img2: graceDesk,
      img3: graceIphone1,
      img4: graceIphone2,
      description: {
        en: "A vibrant web presence for a church organization, combining faith and modern design.",
        am: "ለቤተክርስቲያን ድርጅት በደመቀ ሁኔታ የተዘጋጀ ድረ-ገጽ፣ እምነትን እና ዘመናዊ ዲዛይንን ያጣመረ።"
      },
      context: {
        en: "Created to help the foundation reach a wider audience and simplify the contribution process.",
        am: "ፋውንዴሽኑ ሰፊ ተደራሽነት እንዲኖረው እና የልገሳ ሂደቱን ለማቅለል የተፈጠረ።"
      },
      responsive: {
        en: "Features a highly accessible design system optimized for both desktop and mobile users.",
        am: "ለዴስክቶፕ እና ለሞባይል ተጠቃሚዎች ተስማሚ ሆኖ የተዘጋጀ ከፍተኛ ተደራሽነት ያለው ዲዛይን።"
      }
    },
    {
      id: "03",
      title: "Knudsen Site",
      src: "https://tanyasite.netlify.app/",
      img1: tanyaHome,
      img2: tanyaDesk,
      img3: tanyaIphone1,
      img4: tanyaIphone2,
      description: {
        en: "A personal portfolio and blog site crafted for a creative professional with a unique voice.",
        am: "ልዩ ድምፅ ላለው የፈጠራ ባለሙያ የተዘጋጀ የግል ፖርትፎሊዮ እና ብሎግ።"
      },
      context: {
        en: "Designed for a premium client needing a visual-heavy site that remains fast and responsive.",
        am: "ፈጣን እና ምላሽ ሰጪ የሆነ፣ በምስሎች የታጀበ ድረ-ገጽ ለሚፈልግ ታዋቂ ደንበኛ የተነደፈ።"
      },
      responsive: {
        en: "Utilizes advanced image optimization and grid systems for seamless multi-device browsing.",
        am: "በተለያዩ መሳሪያዎች ላይ ያለምንም መቆራረጥ ለመጠቀም የላቀ የምስል ማመቻቻ እና የግሪድ ሲስተሞችን ይጠቀማል።"
      }
    },
    {
      id: "04",
      title: "Constantin Foundation",
      src: "https://constantinefoundation.org/",
      img1: constantineHome,
      img2: constantineMac,
      img3: constantineIphone1,
      img4: constantineIphone2,
      description: {
        en: "A foundation website built to communicate impact and drive community engagement.",
        am: "ተፅእኖን ለመግባባት እና የማህበረሰብ ተሳትፎን ለማነሳሳት የተገነባ የፋውንዴሽን ድረ-ገጽ።"
      },
      context: {
        en: "Built to handle high traffic and multiple resource downloads with a clean, scholarly interface.",
        am: "ከፍተኛ የጎብኝዎች ብዛትን እና በርካታ የንባብ ማውረጃዎችን ለማስተናገድ የተገነባ ንጹህ በይነገጽ።"
      },
      responsive: {
        en: "Employs an adaptive layout that gracefully adjusts from large iMac screens to mobile phones.",
        am: "ከትልቅ የኢማክ ስክሪን እስከ ሞባይል ስልኮች ድረስ በሚገባ የሚስተካክል አቀማመጥን ይጠቀማል።"
      }
    },
    {
      id: "05",
      title: "YouTube Clone",
      src: "https://yt--youtbe-clone-xjkdsdfs.netlify.app/",
      img1: ytHome,
      img2: ytDesk,
      img3: ytIphone2,
      img4: ytIphone1,
      description: {
        en: "A pixel-perfect YouTube clone featuring video playback, search, and a responsive layout.",
        am: "ቪዲዮ ማጫወቻን፣ ፍለጋን እና ምላሽ ሰጪ አቀማመጥን ያካተተ ትክክለኛ የዩቲዩብ ክሎን።"
      },
      context: {
        en: "An exercise in mastering React and the implementation of globally recognized UI patterns.",
        am: "ሪያክትን ለማጥናት እና በዓለም አቀፍ ደረጃ የታወቁ የUI ንድፎችን ለመለማመድ የተሰራ።"
      },
      responsive: {
        en: "Perfectly mirrors YouTube's grid behaviors and responsive sidebar transitions.",
        am: "የዩቲዩብን የግርግር ባህሪያት እና የምላሽ ሰጪ የጎን አሞሌ ሽግግሮችን ሙሉ ለሙሉ ይከተላል።"
      }
    },
    {
      id: "06",
      title: "Aladia Platform",
      src: "https://aladia.io/",
      img1: aladiaMain,
      img2: aladiaDesk,
      img3: aladiaIphone1,
      img4: aladiaIphone2,
      description: {
        en: "Backend architecture and API integration for a growing Italian SaaS platform.",
        am: "ለሚያድግ የጣሊያን SaaS ፕላትፎርም የኋላ-መዝገብ (Backend) አርክቴክቸር እና የኤፒአይ ውህደት።"
      },
      context: {
        en: "Focused on bridging the gap between talent and opportunity through intelligent screening.",
        am: "በብልህ የማጣሪያ ዘዴዎች አማካኝነት በችሎታ እና በዕድል መካከል ያለውን ልዩነት ለመሙላት ትኩረት ያደረገ።"
      },
      responsive: {
        en: "A high-performance web app optimized for real-time video and data processing.",
        am: "ለቀጥታ ቪዲዮ እና ውሂብ ሂደት የተመቻቸ ከፍተኛ አፈጻጸም ያለው የዌብ መተግበሪያ።"
      }
    }
  ]
};
