import {
  AcademicCapIcon,
  BookOpenIcon,
  ClipboardDocumentCheckIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { logo, title } from "./branding.mjs";

export const metadata = {
  title,
  description: "Online education tool for electrical engineering students",
};

function NavItem({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      className={`rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 ${className}`}
      href={href}
    >
      {children}
    </Link>
  );
}

const repoUrl = "https://github.com/driveconstructor/driveconstructor";
const commit = process.env.GITHUB_SHA;
const version = `${process.env.npm_package_version}-${
  commit?.substring(0, 6) ?? "snapshot"
}`;

const feedbackFormUrl = process.env.FEEDBACK_FORM_URL;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto flex h-screen flex-col justify-between">
      <nav className="flex items-center print:hidden">
        <NavItem href="/" className="text-xl flex items-center">
          <Image
            src={logo.src}
            alt="logo"
            width={20}
            height={20}
            title="Home"
          />
          <div className="pl-1 hidden md:block" title="Home">
            {title}
          </div>
        </NavItem>
        <NavItem href="/docs/textbook" className="text-m flex items-center">
          <BookOpenIcon width={20} height={20} title="Textbook"></BookOpenIcon>
          <div className="pl-1 hidden md:block">Textbook</div>
        </NavItem>
        <NavItem href="/docs/exercises" className="flex items-center text-m">
          <AcademicCapIcon
            width={20}
            height={20}
            title="Exercises"
          ></AcademicCapIcon>
          <div className="pl-1 hidden md:block">Exercises</div>
        </NavItem>
        <NavItem href="/my-systems" className="flex items-center text-m">
          <ClipboardDocumentCheckIcon
            width={20}
            height={20}
            title="My systems"
          ></ClipboardDocumentCheckIcon>
          <div className="pl-1 hidden md:block">My systems</div>
        </NavItem>
        {feedbackFormUrl ? (
          <NavItem href={feedbackFormUrl} className="flex items-center text-m">
            <PaperAirplaneIcon
              width={20}
              height={20}
              title="Feedback"
            ></PaperAirplaneIcon>
            <div className="pl-1 hidden md:block">Send feedback</div>
          </NavItem>
        ) : null}
      </nav>
      <main className="mb-auto px-4"> {children}</main>
      <footer className="flex flex-wrap justify-end gap-x-3 p-2 text-xs sm:gap-x-1">
        {/* on a phone the parts wrap, so the dots between them are left out */}
        <span>
          DriveConstructor by A. Gavrilov, A. Matveev and{" "}
          <Link className="underline" href={`${repoUrl}/graphs/contributors`}>
            contributors
          </Link>
        </span>
        <span className="hidden sm:inline">·</span>
        <Link className="underline" href={`${repoUrl}/blob/main/LICENSE`}>
          Open source under Apache 2.0
        </Link>
        <span className="hidden sm:inline">·</span>
        <Link className="underline" href={repoUrl}>
          Source on GitHub
        </Link>
        <span className="hidden sm:inline">·</span>
        {commit ? (
          <Link className="underline" href={`${repoUrl}/commit/${commit}`}>
            v{version}
          </Link>
        ) : (
          <span>v{version}</span>
        )}
      </footer>
    </div>
  );
}
