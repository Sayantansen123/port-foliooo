import {
    SiJavascript, SiHtml5, SiCss, SiTailwindcss, SiReact, SiNextdotjs,
    SiExpress, SiFastapi, SiGo, SiMongodb, SiMysql, SiPostgresql, SiRedis,
    SiJenkins, SiDocker, SiGithubactions,
} from "react-icons/si";
import { FaLaptopCode, FaServer, FaInfinity, FaShieldAlt } from "react-icons/fa";

/*
 * Positions are fractions of the screen (x, y), so the board scales to any size.
 * Each stack's skills sit loosely together: frontend top-left, backend top-right,
 * DevOps bottom-left. Bottom-right stays free for Security to appear.
 */
export const SKILLS = [
    { id: "js", label: "JavaScript", icon: SiJavascript, color: "#E8C900", group: "frontend", x: 0.09, y: 0.27 },
    { id: "docker", label: "Docker", icon: SiDocker, color: "#2496ED", group: "devops", x: 0.13, y: 0.68 },
    { id: "postgres", label: "PostgreSQL", icon: SiPostgresql, color: "#4169E1", group: "backend", x: 0.6, y: 0.25 },
    { id: "react", label: "React", icon: SiReact, color: "#22B8E0", group: "frontend", x: 0.11, y: 0.45 },
    { id: "redis", label: "Redis", icon: SiRedis, color: "#DC382D", group: "backend", x: 0.75, y: 0.23 },
    { id: "html", label: "HTML", icon: SiHtml5, color: "#E34F26", group: "frontend", x: 0.24, y: 0.24 },
    { id: "jenkins", label: "Jenkins", icon: SiJenkins, color: "#D24939", group: "devops", x: 0.31, y: 0.72 },
    { id: "express", label: "Express.js", icon: SiExpress, color: "#111111", group: "backend", x: 0.61, y: 0.42 },
    { id: "tailwind", label: "Tailwind", icon: SiTailwindcss, color: "#06B6D4", group: "frontend", x: 0.27, y: 0.43 },
    { id: "mongodb", label: "MongoDB", icon: SiMongodb, color: "#47A248", group: "backend", x: 0.91, y: 0.27 },
    { id: "next", label: "Next.js", icon: SiNextdotjs, color: "#111111", group: "frontend", x: 0.41, y: 0.5 },
    { id: "fastapi", label: "FastAPI", icon: SiFastapi, color: "#009688", group: "backend", x: 0.77, y: 0.4 },
    { id: "go", label: "Golang", icon: SiGo, color: "#00ADD8", group: "backend", x: 0.92, y: 0.46 },
    { id: "css", label: "CSS", icon: SiCss, color: "#1572B6", group: "frontend", x: 0.39, y: 0.29 },
    { id: "cicd", label: "CI/CD", icon: SiGithubactions, color: "#2088FF", group: "devops", x: 0.2, y: 0.84 },
    { id: "mysql", label: "MySQL", icon: SiMysql, color: "#4479A1", group: "backend", x: 0.73, y: 0.57 },
];

/* The stacks the skills merge into. Security only appears once the first three exist. */
export const GROUPS = [
    { id: "frontend", label: "Frontend", icon: FaLaptopCode, x: 0.27, y: 0.38 },
    { id: "backend", label: "Backend", icon: FaServer, x: 0.73, y: 0.38 },
    { id: "devops", label: "DevOps", icon: FaInfinity, x: 0.27, y: 0.7 },
    { id: "security", label: "Security", icon: FaShieldAlt, x: 0.73, y: 0.7 },
];

export const FINAL = { x: 0.5, y: 0.54 };
export const BASE_GROUPS = ["frontend", "backend", "devops"];
export const membersOf = (groupId) => SKILLS.filter((s) => s.group === groupId);
