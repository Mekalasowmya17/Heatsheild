/**
 * Heat & Your Body View
 * Educational, science-grounded breakdown of how extreme thermal environments
 * affect human physiology (dehydration, heat exhaustion, heat stroke warning signs,
 * humidity dynamics, nighttime heat, and when to seek emergency help).
 * 
 * STRICTLY EDUCATIONAL — Non-diagnostic.
 */

import React, { useState } from 'react';
import {
  Heart,
  Droplets,
  AlertOctagon,
  Moon,
  Wind,
  ShieldAlert,
  PhoneCall,
  Activity,
  CheckCircle2,
  HelpCircle,
  Thermometer,
} from 'lucide-react';

interface HeatAndBodyViewProps {
  onNavigateToEmergency?: () => void;
}

export function HeatAndBodyView({ onNavigateToEmergency }: HeatAndBodyViewProps) {
  const [activeSection, setActiveSection] = useState<string>('exhaustion');

  const topics = [
    {
      id: 'exhaustion',
      title: 'Heat Exhaustion vs. Stroke',
      icon: Thermometer,
      tag: 'Critical Safety',
    },
    {
      id: 'dehydration',
      title: 'Dehydration & Electrolytes',
      icon: Droplets,
      tag: 'Hydration',
    },
    {
      id: 'stress',
      title: 'Cardiovascular Strain',
      icon: Heart,
      tag: 'Circulation',
    },
    {
      id: 'humidity',
      title: 'Why Humidity Matters',
      icon: Wind,
      tag: 'Evaporation',
    },
    {
      id: 'night',
      title: 'Why Night Heat Prevents Recovery',
      icon: Moon,
      tag: 'Sleep & Heart',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mb-2 border border-blue-100">
          <Activity className="w-3.5 h-3.5" />
          <span>Biometeorology & Health</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Heat & Your Body
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Understand how thermal stress affects circulation, sweat efficiency, and internal organ load.
        </p>
      </div>

      {/* Emergency Guidance Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-sm text-rose-900">
              Recognize Heat Stroke Early
            </div>
            <p className="text-xs font-normal text-rose-700 mt-0.5 max-w-xl leading-relaxed">
              If someone is confused, has stopped sweating, is vomiting, or collapses, call emergency medical assistance immediately. Heat stroke is a medical emergency.
            </p>
          </div>
        </div>
        {onNavigateToEmergency && (
          <button
            onClick={onNavigateToEmergency}
            className="py-2 px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-medium text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Emergency Protocol</span>
          </button>
        )}
      </div>

      {/* Quick Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {topics.map((t) => {
          const Icon = t.icon;
          const isSelected = activeSection === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveSection(t.id)}
              className={`py-2 px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.title}</span>
            </button>
          );
        })}
      </div>

      {/* Section 1: Exhaustion vs Heat Stroke */}
      {activeSection === 'exhaustion' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Heat Exhaustion Card */}
            <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-amber-50 text-amber-800 border border-amber-200">
                  Early Warning Sign
                </span>
                <span className="text-xs text-slate-400 font-medium">Act Promptly</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Heat Exhaustion
              </h3>
              <p className="text-xs font-normal text-slate-600">
                Occurs when your body loses excessive water and salt through heavy sweating.
              </p>
              <div className="space-y-1.5 text-xs text-slate-700 font-normal">
                <div className="font-medium text-slate-900">Typical Symptoms:</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  <li>Heavy sweating & cool, clammy skin</li>
                  <li>Dizziness, lightheadedness, or fainting</li>
                  <li>Fast, weak pulse & muscle cramps</li>
                  <li>Nausea, headache, extreme fatigue</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100 text-xs font-normal text-amber-900 space-y-1">
                <div className="font-medium">What to do:</div>
                <p>Move to shade or AC, loosen clothes, sip cool water, and rest with legs slightly elevated.</p>
              </div>
            </div>

            {/* Heat Stroke Card */}
            <div className="bg-white rounded-2xl border border-rose-300 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-rose-50 text-rose-800 border border-rose-200">
                  Medical Emergency
                </span>
                <span className="text-xs text-rose-600 font-medium">Call 112 / 108</span>
              </div>
              <h3 className="text-lg font-semibold text-rose-900">
                Heat Stroke
              </h3>
              <p className="text-xs font-normal text-slate-600">
                Core body temperature surges above 40°C (104°F) as the internal thermoregulatory center fails.
              </p>
              <div className="space-y-1.5 text-xs text-slate-700 font-normal">
                <div className="font-medium text-slate-900">Emergency Red Flags:</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  <li>High body temp (&gt; 40°C / 104°F)</li>
                  <li>Altered mental state, confusion, slurred speech</li>
                  <li>Hot, dry skin OR profuse sweating that stops</li>
                  <li>Rapid, strong pulse, vomiting, loss of consciousness</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-normal text-rose-900 space-y-1">
                <div className="font-medium">Immediate First Aid:</div>
                <p>Call emergency services. Immerse in cool water or place ice/cool wet towels on neck, armpits, and groin.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Dehydration */}
      {activeSection === 'dehydration' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Dehydration & Electrolyte Depletion
          </h3>
          <p className="text-sm font-normal text-slate-600 leading-relaxed">
            In hot weather, the human body can sweat between 1.0 and 2.5 liters per hour during physical activity. Sweat carries essential electrolytes—primarily sodium, potassium, and chloride.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
              <div className="font-semibold text-xs text-blue-900">1. Early Thirst Is Late</div>
              <p className="text-xs font-normal text-slate-600">
                By the time you feel thirsty, your body has already lost 1–2% of its total fluid volume.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
              <div className="font-semibold text-xs text-blue-900">2. Urine Color Gauge</div>
              <p className="text-xs font-normal text-slate-600">
                Pale, clear straw color indicates good hydration. Dark amber signifies acute dehydration.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
              <div className="font-semibold text-xs text-blue-900">3. Electrolyte Balance</div>
              <p className="text-xs font-normal text-slate-600">
                Drinking pure water without minerals during heavy sweating can dilute blood sodium (hyponatremia).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Cardiovascular Strain */}
      {activeSection === 'stress' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Cardiovascular Strain & Vasodilation
          </h3>
          <p className="text-sm font-normal text-slate-600 leading-relaxed">
            To release excess metabolic heat, blood vessels in your skin dilate (open up). To maintain blood pressure and push blood to the skin for convective cooling, your heart must beat significantly faster and harder.
          </p>

          <div className="space-y-2 text-xs font-normal text-slate-600">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="font-semibold text-slate-800">Cardiac Output Surges:</strong> During severe heat exposure, cardiac output can increase by up to 2–4 times resting baseline to circulate blood to peripheral skin tissue.
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="font-semibold text-slate-800">Why Older Adults Are Vulnerable:</strong> The aging cardiovascular system has reduced maximum cardiac pumping capacity and takes longer to redirect blood flow, leading to faster core overheating.
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Why Humidity Matters */}
      {activeSection === 'humidity' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Why Humidity Multiplies Heat Danger
          </h3>
          <p className="text-sm font-normal text-slate-600 leading-relaxed">
            Sweat does not cool the body simply by appearing on the skin. Cooling occurs purely through <strong>evaporation</strong>—the phase change of water to vapor absorbs latent heat from the skin.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-semibold text-xs text-slate-900">In Dry Air (Low Humidity)</div>
              <p className="text-xs font-normal text-slate-600">
                Sweat evaporates rapidly. Even at 40°C, the skin surface can shed heat effectively if adequate water is consumed.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100 space-y-1">
              <div className="font-semibold text-xs text-rose-900">In Humid Air (High Moisture)</div>
              <p className="text-xs font-normal text-slate-600">
                The air is already saturated with water vapor. Sweat drips off without evaporating, offering zero cooling while draining vital fluids.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Section 5: Why Night Heat Matters */}
      {activeSection === 'night' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Why Night Heat Prevents Thermal Recovery
          </h3>
          <p className="text-sm font-normal text-slate-600 leading-relaxed">
            During sleep, human core body temperature naturally drops by 0.5°C to 1.0°C to allow cellular repair, immune consolidation, and cardiovascular resting. When nighttime ambient temperatures stay above 25°C–26°C with high humidity:
          </p>

          <div className="space-y-2 text-xs font-normal text-slate-600">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="font-semibold text-slate-800">Continuous Elevated Heart Rate:</strong> The heart never enters its deep recovery rest state because skin circulation remains elevated all night.
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="font-semibold text-slate-800">Cumulative Heat Fatigue:</strong> Successive hot nights lead to progressive sleep deprivation, impairing reaction times and thermal tolerance the next day.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
