import { SiReact, SiJavascript, SiCss, SiNextdotjs, SiTypescript, SiTailwindcss, SiReactquery } from "react-icons/si";
import { FaPlug, FaLock, FaUserShield } from "react-icons/fa";

/* ---------------- Full time ---------------- */
export const FULL_TIME = {
    role: "Software Engineer",
    company: "Digitap AI",
    period: "Sep 2026 – Present",
    tags: ["Full time", "Converted from internship"],
    project: {
        name: "Enterprise Portal v4",
        status: "in progress",
        summary:
            "Migrating Enterprise Portal v3 to a modern architecture.",
    },
    // v3 → v4
    migration: [
        { from: { label: "React", icon: SiReact }, to: { label: "Next.js", icon: SiNextdotjs, color: "#111111" } },
        { from: { label: "JavaScript", icon: SiJavascript }, to: { label: "TypeScript", icon: SiTypescript, color: "#3178C6" } },
        { from: { label: "CSS", icon: SiCss }, to: { label: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" } },
        { from: { label: "Custom API handling", icon: FaPlug }, to: { label: "TanStack Query", icon: SiReactquery, color: "#FF4154" } },
        { from: { label: "Legacy authorization", icon: FaLock }, to: { label: "CASL", icon: FaUserShield, color: "#29274D" } },
    ],
    building: [
        "User Management module",
        "Feature-level architecture",
        "User create, edit & view workflows",
        "User ID-based routing",
        "API integration & query caching",
        "Large datasets & query parameters",
        "Authorization with CASL",
        "Making legacy code maintainable",
    ],
    exposure: ["Storybook", "Nextra", "Interactive documentation", "Login-flow pipelines", "Feature-level code organization"],
};

/* ---------------- Internship ---------------- */
export const INTERNSHIP = {
    role: "Frontend / React SDK Intern",
    company: "Digitap AI",
    period: "Feb 2026 – Aug 2026",
    summary:
        "Worked on the Enterprise Portal and the Demo Website of a fintech verification platform, shipping production features and integrations.",
    stats: [
        { value: "6–7", label: "services integrated" },
        { value: "30+", label: "bugs fixed" },
        { value: "2", label: "products: Enterprise Portal & Demo Website" },
    ],
    areas: [
        {
            id: "api",
            label: "API & SDK integrations",
            items: [
                "Mobile-to-PAN integration",
                "PAN-to-Aadhaar integration",
                "UAN / PAN service integrations",
                "API configurations & custom API logic",
                "Removed hardcoded values from Demo Website service suites",
            ],
        },
        {
            id: "ui",
            label: "UI development",
            items: [
                "DigiLocker UI",
                "ESIC UI",
                "Email OTP integration",
                "LEI functionality",
                "CKYC search & download",
                "Deepfake Detection UI",
                "Activity Log",
                "Consent Dashboard",
            ],
        },
        {
            id: "business",
            label: "Business features",
            items: [
                "Business Profile Suite",
                "Business Profile Configuration (BPC) revamp",
                "Skip Tracing revamp",
                "React Error Boundary implementation",
            ],
        },
    ],
};

/* ---------------- Freelance ---------------- */
export const FREELANCE = {
    role: "Freelance Developer",
    company: "Independent",
    period: "2024 – Present",
    summary:
        "Building websites and web apps for my own clients, from the first rough sketch to something live on the internet. Still taking on work alongside my full-time role.",
};
