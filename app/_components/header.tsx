"use client";

import { useEffect, useState } from "react";
import "../../public/vector.svg";
import "../style/header.css";
export default function Header() {
  const [isHovered, setIsHovered] = useState(false);
  return (
    <header
      onMouseOver={() => setIsHovered(true)}
      onMouseOut={() => setIsHovered(false)}
      className={`flex ${
        !isHovered && "aspect-square"
      } sticky top-8 squircle mx-auto mt-16 items-center glass glow gradient-border`}>
      <img
        id="logo"
        src="/vector.svg"
        alt="Logo"
        className="h-10 aspect-square inline-block spin"
      />
      {isHovered && <div className="">Brandon J. Clarke</div>}
    </header>
  );
}
