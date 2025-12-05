"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreateJobButton } from "./create-job-button";
import { SimulateErrorButton } from "./simulate-error-button";

export default function AdminNav() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  const navLinks = [
    { href: "/", label: "Jobs" },
    { href: "/calculations", label: "Tax Calculations" },
    { href: "/emails", label: "Emails" },
  ];

  return (
    <nav className="w-full bg-white/50 border-b border-gray-200 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Title */}
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold bg-gradient-to-br from-black via-[#171717] to-[#4b4b4b] bg-clip-text text-transparent">
              FGR Admin
            </h1>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  px-3 py-2 text-sm font-medium transition-colors
                  ${
                    isActive(link.href)
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-700 hover:text-blue-600 hover:border-b-2 hover:border-blue-300"
                  }
                `}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <div className="scale-75 origin-right">
              <CreateJobButton />
            </div>
            <div className="scale-75 origin-left">
              <SimulateErrorButton />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
