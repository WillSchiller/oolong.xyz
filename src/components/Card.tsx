"use client";

import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  variant?: "porcelain" | "cream";
  className?: string;
  hover?: boolean;
}

export default function Card({
  children,
  variant = "porcelain",
  className = "",
  hover = false,
}: CardProps) {
  const variantStyles = {
    porcelain: "bg-oolong-porcelain",
    cream: "bg-oolong-cream",
  };
  
  const hoverStyles = hover
    ? "transition-transform duration-fast hover:scale-[1.02] hover:shadow-md cursor-pointer"
    : "";
  
  return (
    <div
      className={`rounded-md p-md border-2 border-text-dark/10 ${variantStyles[variant]} ${hoverStyles} ${className}`}
    >
      {children}
    </div>
  );
}