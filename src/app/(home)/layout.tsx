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
import { DialogProvider } from "./Dialog";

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
// set in next.config.mjs; shown in UTC to the minute, e.g. 2026-12-15 09:13 UTC
const builtAt = process.env.build_at
  ? `${process.env.build_at.substring(0, 16).replace("T", " ")} UTC`
  : undefined;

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
      <main className="mb-auto px-4">
        <DialogProvider>{children}</DialogProvider>
      </main>
      <footer className="flex flex-wrap justify-end gap-x-3 p-2 text-xs sm:gap-x-1">
        {/* on a phone the parts wrap, so the dots between them are left out */}
        <span>
          © A. Gavrilov, A. Matveev and{" "}
          <Link className="underline" href={`${repoUrl}/graphs/contributors`}>
            contributors
          </Link>
        </span>
        <span className="hidden sm:inline">·</span>
        <Link className="underline" href={`${repoUrl}/blob/main/LICENSE`}>
          Apache 2.0
        </Link>
        <span className="hidden sm:inline">·</span>
        <Link className="underline" href={repoUrl}>
          GitHub
        </Link>
        <span className="hidden sm:inline">·</span>
        <span>
          {commit ? (
            <Link className="underline" href={`${repoUrl}/commit/${commit}`}>
              v{version}
            </Link>
          ) : (
            `v${version}`
          )}
          {builtAt ? `, ${builtAt}` : null}
        </span>
      </footer>
    </div>
  );
}
