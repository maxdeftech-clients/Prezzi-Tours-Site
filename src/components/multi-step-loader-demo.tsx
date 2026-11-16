"use client";
import React, { useState } from "react";
import { MultiStepLoader as Loader } from "./ui/multi-step-loader";
import { IconSquareRoundedX } from "@tabler/icons-react";

const loadingStates = [
  {
    text: "Checking Montego Bay & Ocho Rios pier windows",
  },
  {
    text: "Matching licensed Prezzitours excursion driver",
  },
  {
    text: "Calculating per guest USD / JMD rates",
  },
  {
    text: "Tailoring your excursion packing checklist",
  },
  {
    text: "Preparing itinerary & WhatsApp dispatch voucher",
  },
];

export function MultiStepLoaderDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="w-full h-[60vh] flex items-center justify-center">
      {/* Core Loader Modal */}
      <Loader loadingStates={loadingStates} loading={loading} duration={2000} />

      <button
        type="button"
        onClick={() => setLoading(true)}
        className="bg-[#a5b995] hover:bg-[#a5b995]/90 text-black mx-auto text-sm md:text-base transition font-medium duration-200 h-10 rounded-lg px-8 flex items-center justify-center shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.25),inset_0_1px_0_0_rgba(255,255,255,0.25)] cursor-pointer"
      >
        Click to load
      </button>

      {loading && (
        <button
          type="button"
          aria-label="Close loader"
          className="fixed top-4 right-4 text-black dark:text-white z-[120] cursor-pointer"
          onClick={() => setLoading(false)}
        >
          <IconSquareRoundedX className="h-10 w-10" />
        </button>
      )}
    </div>
  );
}

export default MultiStepLoaderDemo;
