"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

interface AnimatedStatsCardProps {
  targetValue: number;
  label: string;
  color: string;
  borderColor: string;
  showStars?: boolean;
  starCount?: number;
  suffix?: string;
  duration?: number;
}

export function AnimatedStatsCard({
  targetValue,
  label,
  color,
  borderColor,
  showStars = false,
  starCount = 5,
  suffix = "",
  duration = 2000
}: AnimatedStatsCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [animatedStars, setAnimatedStars] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const element = document.getElementById(`stats-card-${targetValue}`);
    if (element) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [targetValue]);

  useEffect(() => {
    if (!isVisible) return;

    // Animate the number
    const startTime = Date.now();
    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      
      setDisplayValue(Math.floor(targetValue * easeOutQuart));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    // Animate stars if enabled
    if (showStars) {
      const starAnimationDelay = 200;
      for (let i = 0; i <= starCount; i++) {
        setTimeout(() => {
          setAnimatedStars(i);
        }, i * starAnimationDelay);
      }
    }

    animate();
  }, [isVisible, targetValue, duration, showStars, starCount]);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace('.0', '') + '00';
    }
    return num.toString();
  };

  return (
    <div
      id={`stats-card-${targetValue}`}
      className={`flex flex-col bg-white p-6 rounded-2xl text-center border-4 ${borderColor} shadow-lg hover:shadow-xl transition-shadow justify-center`}
    >
      {showStars && (
        <div className="flex items-center justify-center gap-1 mb-3">
          {[...Array(6)].map((_, i) => (
            <Star
              key={i}
              className={`h-6 w-6 transition-all duration-300 ${
                i < animatedStars
                  ? "fill-yellow-400 text-yellow-400 scale-110"
                  : "fill-gray-300 text-gray-300 scale-100"
              }`}
              style={{
                transitionDelay: `${i * 100}ms`
              }}
            />
          ))}
        </div>
      )}
      
      <div className={`text-5xl font-black ${color} mb-2 transition-all duration-300`}>
        {showStars ? `${displayValue}/6` : `${formatNumber(displayValue)}${suffix}`}
      </div>
      
      <div className="text-sm text-gray-700 font-bold">{label}</div>
    </div>
  );
}