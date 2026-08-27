/**
 * HeatShield AI - Help & Support Screen
 * Explains HeatShield metrics, interpretation guide, FAQs, and public health contacts
 */

import React, { useState } from 'react';
import {
  HelpCircle,
  Shield,
  PhoneCall,
  Info,
  ChevronDown,
  ChevronUp,
  Heart,
  Droplets,
  ExternalLink,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export const HelpView: React.FC<{ onNavigateToEmergency: () => void; onNavigateToScience: () => void }> = ({
  onNavigateToEmergency,
  onNavigateToScience,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How is HeatShield AI different from my phone’s default weather app?',
      a: 'Standard weather apps show the shade air thermometer temperature. HeatShield AI calculates physiological heat strain on the human body by combining temperature with humidity (sweat evaporation barrier), direct solar radiant heat, wind cooling factor, and nocturnal recovery limits.',
    },
    {
      q: 'What is the "Worst Period Today" and why does it matter?',
      a: 'The worst period is the window of maximum solar irradiance combined with highest thermal index. Scheduling strenuous outdoor tasks outside this window significantly reduces heat stroke and cardiovascular exhaustion risk.',
    },
    {
      q: 'What does "Night Recovery" mean?',
      a: 'When nighttime temperatures stay above 25°C with high humidity, your core body temperature cannot cool down during sleep. This causes cumulative cardiovascular stress over consecutive hot nights.',
    },
    {
      q: 'Where does the data come from?',
      a: 'All meteorological and atmospheric measurements come directly from Open-Meteo API and Copernicus CAMS European atmospheric monitoring. No numbers are simulated or guessed.',
    },
    {
      q: 'How should outdoor workers use this app?',
      a: 'Outdoor workers should check the "Plan My Day" and "Safety Guide" tabs. On High or Extreme days, introduce mandatory 15-minute rest breaks in shade every 45 minutes and drink 1 cup of water every 20 minutes.',
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5 text-blue-600 mb-1">
          <HelpCircle className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">User Support & Guidance</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
          Help & Support
        </h1>
        <p className="text-sm text-[#64748B] mt-1 font-normal">
          Learn how to interpret heat risk, follow safety recommendations, and get assistance.
        </p>
      </div>

      {/* Emergency Quick Banner */}
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-rose-900">Experiencing Heat Stroke Symptoms?</h2>
            <p className="text-xs text-rose-700 mt-0.5">
              Confusion, loss of consciousness, hot dry skin, or rapid pulse is a medical emergency.
            </p>
          </div>
        </div>
        <button
          onClick={onNavigateToEmergency}
          className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
        >
          View Emergency Hotlines
        </button>
      </div>

      {/* Frequently Asked Questions */}
      <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 border-b border-[#DCE6F2] pb-3">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <MessageSquare className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-[#172033]">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-[#DCE6F2]">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-sm text-[#172033] hover:text-blue-600 transition-colors cursor-pointer group"
                >
                  <span className="pr-4">{faq.q}</span>
                  <div className="p-1 rounded-lg bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-[#64748B] font-normal leading-relaxed mt-2.5 pt-1 pl-1">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scientific Transparency Card */}
      <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[#172033] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Biometeorological Transparency</span>
          </h3>
          <p className="text-xs text-[#64748B] max-w-xl">
            HeatShield AI formulas are aligned with the World Health Organization (WHO), NOAA National Weather Service, and ISO 7243 industrial ergonomics standards.
          </p>
        </div>

        <button
          onClick={onNavigateToScience}
          className="py-2 px-4 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-xs font-semibold text-blue-700 transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
        >
          View Scientific Algorithms
        </button>
      </div>
    </div>
  );
};
