
import { documents as documentLibrary } from "./documents";

const subjectDefinitions = [
  {
    id: 1,
    name: "Java",
    category: "PROGRAMMING",
    description: "Master Java programming, collections, multithreading and enterprise Java development.",
    accent: "#E9AD24",
    icon: "Code2",
  },
  {
    id: 2,
    name: "JavaScript",
    category: "WEB DEVELOPMENT",
    description: "Learn JavaScript fundamentals, DOM manipulation, events and modern ES6 concepts.",
    accent: "#00D9FF",
    icon: "Braces",
  },
  {
    id: 3,
    name: "DBMS",
    category: "DATABASE",
    description: "Understand database concepts, normalization and relational database design.",
    accent: "#8C83FF",
    icon: "Database",
  },
  {
    id: 4,
    name: "Docker",
    category: "DEVOPS",
    description: "Learn Docker, containers and application deployment.",
    accent: "#2496ED",
    icon: "Layers",
  },
  {
    id: 5,
    name: "React",
    category: "FRONTEND DEVELOPMENT",
    description: "Build interactive user interfaces using components, hooks and React.",
    accent: "#61DAFB",
    icon: "Braces",
  },
  {
    id: 6,
    name: "Spring and Spring Boot",
    category: "BACKEND DEVELOPMENT",
    description: "Learn Spring Framework, Spring Boot, REST APIs and enterprise Java development.",
    accent: "#58C98D",
    icon: "Layers",
  },
];

// Attach PDF documents to each subject.
// Keep categories visible even when they have zero PDFs.

export const subjects = subjectDefinitions.map((subject) => ({
  ...subject,
  documents: documentLibrary[subject.name] || [],
}));
