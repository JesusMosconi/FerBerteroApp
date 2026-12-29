import type { ReactNode, SVGProps } from "react";

type IconName = "pencil" | "copy" | "add" | "calendar" | "list" | "chart" | "chevron" | "check" | "tick" | "search" | "trash" | "video" | "userAdd" | "ban" | "plan" | "eye" | "eyeOff" | "logout";

export function CoachIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    pencil: <><path d="m4 20 4.5-1 10-10-3.5-3.5-10 10L4 20Z" /><path d="m13.5 7 3.5 3.5M15.5 5.5l1.1-1.1a1.5 1.5 0 0 1 2.1 0l.9.9a1.5 1.5 0 0 1 0 2.1l-1.1 1.1" /></>,
    copy: <><rect x="8" y="4" width="11" height="14" rx="1.5" /><path d="M5 7H4v14h11v-2" /></>,
    add: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 15h3" /></>,
    list: <><path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2" /></>,
    chart: <><path d="M4 20V4M4 20h16M7 15l4-4 3 2 5-6" /></>,
    chevron: <path d="m5 9 7 7 7-7" />,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    tick: <path d="m5 12 4.5 4.5L19 7" />,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    trash: <><path d="M4 7h16M9 4h6M7 7l1 13h8l1-13M10 11v6M14 11v6" /></>,
    video: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3V9Z" /></>,
    userAdd: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2H3ZM18 8v7M14.5 11.5h7" /></>,
    ban: <><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6 18.4 18.4" /></>,
    plan: <><path d="m5 4 15 15M8 3l3 3-5 5-3-3 5-5ZM16 13l5 5-3 3-5-5" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="M3 3 21 21M10 6.2A11 11 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3 3.5M6 6.8C3.4 8.6 2 12 2 12s3.5 6 10 6c1.4 0 2.7-.3 3.8-.8" /></>,
    logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M14 7l5 5-5 5M8 12h11" /></>,
  };
  return <svg {...props} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
