"use client";
import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export default function BigButton({ variant = "primary", className = "", ...rest }: Props) {
  const cls = variant === "primary" ? "btn-big" : "btn-big-secondary";
  return <button className={`${cls} ${className}`} {...rest} />;
}
