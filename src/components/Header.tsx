"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? "bg-white/95 backdrop-blur-sm shadow-sm" : ""
    }`}>
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image 
            src="/oolong.png" 
            alt="OOLONG" 
            width={48}
            height={48}
            className="rounded-lg"
          />
          <span className={`text-2xl font-bold transition-colors ${
            scrolled ? "text-gray-900" : "text-white"
          }`}>OOLONG</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className={`font-medium transition-colors ${
            scrolled ? "text-gray-700 hover:text-gray-900" : "text-white/80 hover:text-white"
          }`}>
            Home
          </Link>
          <Link href="/shelf" className={`font-medium transition-colors ${
            scrolled ? "text-gray-700 hover:text-gray-900" : "text-white/80 hover:text-white"
          }`}>
            Strategies
          </Link>
          <Link href="/about" className={`font-medium transition-colors ${
            scrolled ? "text-gray-700 hover:text-gray-900" : "text-white/80 hover:text-white"
          }`}>
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}