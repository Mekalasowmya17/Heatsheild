/**
 * Safety Guide View
 * Practical, action-oriented public health heat safety guide.
 * Sections: Before going out, While outside, After returning, Keeping home cool,
 * Hydration, Clothing, Exercise, Travel/Commute, Outdoor Work, Family care.
 */

import React, { useState } from 'react';
import { CompleteWeatherData } from '../../types/weather';
import {
  ShieldCheck,
  Droplets,
  Sun,
  Home,
  Shirt,
  Activity,
  Car,
  Briefcase,
  Users,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface SafetyGuideViewProps {
  weatherData: CompleteWeatherData | null;
}

export function SafetyGuideView({ weatherData }: SafetyGuideViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('outdoor');

  const categories = [
    { id: 'outdoor', label: 'Going Outside & Sun', icon: Sun },
    { id: 'home', label: 'Keeping Home Cool', icon: Home },
    { id: 'hydration', label: 'Hydration & Nutrition', icon: Droplets },
    { id: 'clothing', label: 'Clothing & Sunscreen', icon: Shirt },
    { id: 'work_exercise', label: 'Work & Exercise', icon: Briefcase },
    { id: 'travel', label: 'Travel & Vehicles', icon: Car },
    { id: 'family', label: 'Family & Children', icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mb-2 border border-blue-100">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Practical Prevention Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Safety Guide
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Simple, effective steps you and your family can take to prevent heat exhaustion and thermal stress.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`py-2 px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Category 1: Going Outside & Sun */}
      {activeCategory === 'outdoor' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              1. Before You Leave Home
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Pre-Hydrate 30 Mins Ahead</div>
                <p className="font-normal text-slate-600">Drink 300–500ml of cool water or electrolyte fluid before stepping out into direct sunlight.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Apply Broad Spectrum Sunscreen</div>
                <p className="font-normal text-slate-600">Sunburned skin impairs your body's ability to dissipate heat through sweat.</p>
              </div>
            </div>

            <h3 className="text-base font-semibold text-slate-900 pt-2">
              2. While Outside in the Heat
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Stick to Shaded Corridors</div>
                <p className="font-normal text-slate-600">Direct radiant sun adds 5°C to 8°C of apparent heat load compared to tree canopy or building shade.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Micro-Rest Breaks</div>
                <p className="font-normal text-slate-600">Stop in shaded, ventilated spots for 3–5 minutes every 20 minutes of continuous walking.</p>
              </div>
            </div>

            <h3 className="text-base font-semibold text-slate-900 pt-2">
              3. After Coming Back Indoors
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Gradual Cooling</div>
                <p className="font-normal text-slate-600">Rest in a moderately cool room before jumping into an ice-cold shower to prevent vasoconstrictive shock.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">Replenish Lost Fluids</div>
                <p className="font-normal text-slate-600">Sip coconut water, buttermilk (chaas), lemon water with a pinch of salt, or oral rehydration solution.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category 2: Keeping Home Cool */}
      {activeCategory === 'home' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Smart Home Thermal Management
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Block Morning & Afternoon Glare</div>
              <p className="font-normal text-slate-600">Close east-facing curtains in the morning and west-facing shades by noon to stop radiant heat from penetrating glass.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Nighttime Cross-Ventilation</div>
              <p className="font-normal text-slate-600">Open windows on opposite sides of your living space after sunset only when outside air feels cooler than indoors.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Optimize Fans with Wet Towels</div>
              <p className="font-normal text-slate-600">Placing a bowl of ice or a damp towel in front of a table fan creates localized evaporative cooling.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Turn Off Unnecessary Electronics</div>
              <p className="font-normal text-slate-600">Incandescent bulbs, computers, and cooking appliances radiate residual heat into unventilated rooms.</p>
            </div>
          </div>
        </div>
      )}

      {/* Category 3: Hydration & Nutrition */}
      {activeCategory === 'hydration' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Optimal Fluid Intake Guidelines
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
              <div className="font-semibold text-blue-900">Frequent Small Sips</div>
              <p className="font-normal text-slate-600">Your intestines absorb water faster when you drink 150–200ml every 20 minutes rather than gulping a full liter at once.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
              <div className="font-semibold text-blue-900">Natural Electrolytes</div>
              <p className="font-normal text-slate-600">Coconut water, thin salted lassi, barley water, and ORS restore potassium and sodium without heavy refined sugar.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
              <div className="font-semibold text-blue-900">Limit Dehydrating Drinks</div>
              <p className="font-normal text-slate-600">Heavy caffeine, sugary sodas, and alcohol act as diuretics and accelerate fluid loss through kidneys.</p>
            </div>
          </div>
        </div>
      )}

      {/* Category 4: Clothing */}
      {activeCategory === 'clothing' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Protective Fabric & Wear
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Light Colors (White, Beige, Pastels)</div>
              <p className="font-normal text-slate-600">Reflect up to 80% of solar radiation, while dark navy and black absorb nearly all radiant heat.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Loose Cotton & Linen Weaves</div>
              <p className="font-normal text-slate-600">Allow convective air circulation against the skin so sweat vapor can escape into the atmosphere.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Wide-Brimmed Hat or Umbrella</div>
              <p className="font-normal text-slate-600">Protects the neck, ears, and scalp where blood vessels are close to the surface.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">UV400 Sunglasses</div>
              <p className="font-normal text-slate-600">Shields cornea and retinas from high UV radiation reflections from pavement and concrete.</p>
            </div>
          </div>
        </div>
      )}

      {/* Category 5: Work & Exercise */}
      {activeCategory === 'work_exercise' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Work-Rest Schedules for High Heat
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Paced Work-Rest Cycles</div>
              <p className="font-normal text-slate-600">During Very High risk days, shift to a 45-minute work / 15-minute shaded rest cycle to let heart rates normalize.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Buddy System Monitoring</div>
              <p className="font-normal text-slate-600">Heat exhaustion impairs judgment. Co-workers should monitor each other for slurred speech or disorientation.</p>
            </div>
          </div>
        </div>
      )}

      {/* Category 6: Travel & Vehicles */}
      {activeCategory === 'travel' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Vehicle & Commute Safety
          </h3>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 space-y-1 text-xs">
            <div className="font-semibold text-rose-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>Critical Vehicle Greenhouse Effect</span>
            </div>
            <p className="font-normal text-rose-800 leading-relaxed">
              In a parked car under sunlight, the internal cabin temperature rises by 20°C in just 10 minutes, even with windows cracked. Never leave children, seniors, or pets inside a parked vehicle.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Two-Wheeler / Scooter Riders</div>
              <p className="font-normal text-slate-600">Wear breathable cotton full sleeves and a light scarf under helmet to prevent hot wind blast and rapid dehydration.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Car AC Pre-Cooling</div>
              <p className="font-normal text-slate-600">Open all doors for 30 seconds before entering to flush trapped hot air before switching on the air conditioner.</p>
            </div>
          </div>
        </div>
      )}

      {/* Category 7: Family & Children */}
      {activeCategory === 'family' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Protecting Family Members
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Child Hydration Timers</div>
              <p className="font-normal text-slate-600">Young children often ignore thirst while playing. Offer small glasses of water or fruit every 45 minutes.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Check on Isolated Neighbors</div>
              <p className="font-normal text-slate-600">A quick morning knock on elderly neighbors living alone ensures their fan/cooler is functioning and they have water.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
