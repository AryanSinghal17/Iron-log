import React, { useState } from 'react';

interface PoseSliderProps {
  beforeImg: string;
  afterImg: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export default function PoseSlider({
  beforeImg,
  afterImg,
  beforeLabel = 'Before',
  afterLabel = 'After'
}: PoseSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };

  return (
    <div className="relative w-full max-w-lg aspect-[4/5] overflow-hidden border-4 border-iron-800 rounded-lg shadow-2xl select-none">
      {/* After Image (Background) */}
      <img
        src={afterImg || "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=60"}
        alt="After"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute bottom-4 right-4 bg-gold-500 text-iron-950 font-display text-sm font-bold px-2 py-0.5 border border-black shadow">
        {afterLabel}
      </div>

      {/* Before Image (Foreground - Resizable) */}
      <div
        className="absolute inset-0 w-full h-full overflow-hidden"
        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
      >
        <img
          src={beforeImg || "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&auto=format&fit=crop&q=60"}
          alt="Before"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute bottom-4 left-4 bg-blood-600 text-white font-display text-sm px-2 py-0.5 border border-black shadow">
          {beforeLabel}
        </div>
      </div>

      {/* Slider Control Line */}
      <div
        className="absolute inset-y-0 w-1 bg-gold-500 shadow-[0_0_10px_#eab308]"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Handle bar */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-iron-900 border-2 border-gold-500 shadow-lg flex items-center justify-center cursor-ew-resize">
          <span className="text-gold-500 font-extrabold text-xs">◀▶</span>
        </div>
      </div>

      {/* Actual Input Range Overlaid */}
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPosition}
        onChange={handleSliderChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
      />
    </div>
  );
}
