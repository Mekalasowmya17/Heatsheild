/**
 * Who Needs Extra Care View
 * Clear, empathetic, non-technical breakdown of population groups most susceptible
 * to heat strain: Older adults, Children, Outdoor workers, Exercisers, and People with limited cooling.
 */

import React from 'react';
import { CompleteWeatherData } from '../../types/weather';
import {
  Users,
  Baby,
  Briefcase,
  Activity,
  Home,
  CheckCircle2,
  AlertTriangle,
  HeartHandshake,
  ShieldAlert,
} from 'lucide-react';

interface WhoNeedsCareViewProps {
  weatherData: CompleteWeatherData | null;
}

export function WhoNeedsCareView({ weatherData }: WhoNeedsCareViewProps) {
  const riskLevel = weatherData?.analysis?.riskLevel || 'Moderate';

  const groups = [
    {
      id: 'older-adults',
      title: 'Older Adults & Seniors (65+)',
      icon: Users,
      badge: 'Reduced Thirst Reflex',
      bgClass: 'bg-indigo-50/60',
      borderClass: 'border-indigo-100',
      iconClass: 'text-indigo-600 bg-indigo-100',
      whyAffected:
        'Aging skin sweat glands produce less sweat, and internal thirst receptors become less sensitive. Many seniors also take medications (beta blockers, diuretics) that alter fluid balance.',
      todayAction:
        'Call older family members twice daily. Ensure fans or coolers are running and encourage regular sips of water even if they do not feel thirsty.',
    },
    {
      id: 'children',
      title: 'Infants & Young Children',
      icon: Baby,
      badge: 'Rapid Core Warming',
      bgClass: 'bg-rose-50/60',
      borderClass: 'border-rose-100',
      iconClass: 'text-rose-600 bg-rose-100',
      whyAffected:
        'Children have a higher ratio of skin surface area to body mass and a lower sweating rate. Their core body temperature rises 3 to 5 times faster than an adult’s.',
      todayAction:
        'Never leave a child unattended in a parked vehicle for even 30 seconds. Dress them in loose, single-layer light cotton and limit playground time between 11 AM and 4 PM.',
    },
    {
      id: 'outdoor-workers',
      title: 'Outdoor Workers & Manual Laborers',
      icon: Briefcase,
      badge: 'High Exertion Heat Load',
      bgClass: 'bg-amber-50/60',
      borderClass: 'border-amber-100',
      iconClass: 'text-amber-600 bg-amber-100',
      whyAffected:
        'Construction, delivery, security, and agricultural workers combine intense physical metabolic heat with direct solar radiation and hot asphalt reflection.',
      todayAction:
        'Adopt mandatory 15-minute shaded rest breaks every hour. Drink 250ml of water with electrolytes every 20 minutes and monitor co-workers for slurred speech or dizziness.',
    },
    {
      id: 'exercisers',
      title: 'Athletes & Outdoor Exercisers',
      icon: Activity,
      badge: 'Metabolic Heat Spike',
      bgClass: 'bg-emerald-50/60',
      borderClass: 'border-emerald-100',
      iconClass: 'text-emerald-600 bg-emerald-100',
      whyAffected:
        'Vigorous aerobic exercise generates 15 to 20 times the resting metabolic heat, pushing internal core temp upward rapidly in humid environments.',
      todayAction:
        'Shift running, cycling, or gym routines to early morning (before 8 AM). Reduce workout intensity and pre-hydrate with cold fluids.',
    },
    {
      id: 'cooling-difficulty',
      title: 'People Living on Upper Floors / Without AC',
      icon: Home,
      badge: 'Indoor Heat Trapping',
      bgClass: 'bg-slate-50',
      borderClass: 'border-slate-200',
      iconClass: 'text-slate-700 bg-slate-200',
      whyAffected:
        'Concrete and brick retain solar heat and radiate it into top-floor rooms well into the night, creating high indoor thermal stress without airflow.',
      todayAction:
        'Keep curtains or shades drawn during peak sun hours. Open windows only after 8 PM if outdoor air is cooler than indoors, and place cool damp towels on pulse points.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mb-2 border border-blue-100">
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>Community Care & Support</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Who Needs Extra Care?
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Heat does not affect everyone equally. Simple check-ins save lives during elevated thermal conditions.
        </p>
      </div>

      {/* Today's Context Banner */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Current Risk Setting
          </div>
          <div className="text-base font-semibold text-slate-900 mt-0.5">
            Active Hazard Level: <span className="text-rose-600">{riskLevel}</span>
          </div>
        </div>
        <div className="text-xs text-slate-500 font-normal text-right hidden sm:block">
          Personalized based on live meteorological data
        </div>
      </div>

      {/* Group Cards */}
      <div className="space-y-4">
        {groups.map((group) => {
          const Icon = group.icon;
          return (
            <div
              key={group.id}
              className={`bg-white rounded-2xl border ${group.borderClass} p-5 sm:p-6 shadow-xs space-y-3.5`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${group.iconClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base text-slate-900">
                      {group.title}
                    </h3>
                    <span className="text-[11px] font-medium text-slate-500">
                      {group.badge}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Why Heat Affects Them More</span>
                  </div>
                  <p className="font-normal text-slate-600 leading-relaxed">
                    {group.whyAffected}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                  <div className="font-semibold text-blue-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Practical Action for Today</span>
                  </div>
                  <p className="font-normal text-slate-700 leading-relaxed">
                    {group.todayAction}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
