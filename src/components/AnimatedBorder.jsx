import { useEffect, useId, useRef, useState } from "react";

import "./AnimatedBorder.css";

const TRAIL_COLORS = [
  { offset: "0%", color: "#00e5ff" },
  { offset: "20%", color: "#1683ff" },
  { offset: "42%", color: "#7257ff" },
  { offset: "64%", color: "#c23bff" },
  { offset: "82%", color: "#ff3c9e" },
  { offset: "100%", color: "#f8c95a" },
];

export default function AnimatedBorder({ radius = 0 }) {
  const borderRef = useRef(null);
  const gradientId = `rgb-perimeter-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const border = borderRef.current;

    if (!border) return;

    const updateDimensions = () => {
      const { width, height } = border.getBoundingClientRect();

      setDimensions((current) => {
        if (current.width === width && current.height === height) {
          return current;
        }

        return { width, height };
      });
    };

    const observer = new ResizeObserver(updateDimensions);

    observer.observe(border);
    updateDimensions();

    return () => observer.disconnect();
  }, []);

  const { width, height } = dimensions;

  return (
    <svg
      ref={borderRef}
      className="rgb-border-overlay"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {width > 0 && height > 0 && (
        <>
          <defs>
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2={width}
              y2={height}
            >
              {TRAIL_COLORS.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor={stop.color}
                />
              ))}
            </linearGradient>
          </defs>

          <rect
            className="rgb-border-trail"
            x="1"
            y="1"
            width={Math.max(0, width - 2)}
            height={Math.max(0, height - 2)}
            rx={radius}
            pathLength="1000"
            stroke={`url(#${gradientId})`}
            strokeDasharray="300 700"
          />
        </>
      )}
    </svg>
  );
}
