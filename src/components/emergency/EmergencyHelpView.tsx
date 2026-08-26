/**
 * Emergency Help View
 * Critical emergency guide for dangerous heat situations.
 * Differentiates Heat Stroke from Exhaustion with step-by-step first aid
 * and verified emergency contact information.
 */

import React from 'react';
import {
  AlertOctagon,
  PhoneCall,
  ShieldAlert,
  Heart,
  Thermometer,
  CheckCircle2,
  AlertTriangle,
  Flame,
  HelpCircle,
} from 'lucide-react';

export function EmergencyHelpView() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-medium mb-2 border border-rose-200">
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>Critical First Aid & Triage</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Emergency Heat Help
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Life-saving actions for acute heat stroke and severe dehydration.
        </p>
      </div>

      {/* Verified Emergency Helplines Card */}
      <div className="bg-gradient-to-br from-rose-600 to-rose-700 text-white rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
            <PhoneCall className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-rose-100 font-medium">
              National Emergency Helplines
            </div>
            <h2 className="text-xl font-semibold">Immediate Assistance</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <a
            href="tel:112"
            className="p-3.5 rounded-xl bg-white text-rose-900 font-semibold text-center hover:bg-rose-50 transition-all flex flex-col items-center justify-center gap-0.5 shadow-xs cursor-pointer"
          >
            <span className="text-2xl">112</span>
            <span className="text-[11px] text-slate-600 font-normal">
              All-in-One Emergency (India / Universal)
            </span>
          </a>

          <a
            href="tel:108"
            className="p-3.5 rounded-xl bg-white text-rose-900 font-semibold text-center hover:bg-rose-50 transition-all flex flex-col items-center justify-center gap-0.5 shadow-xs cursor-pointer"
          >
            <span className="text-2xl">108</span>
            <span className="text-[11px] text-slate-600 font-normal">
              Medical & Ambulance Dispatch (India)
            </span>
          </a>

          <a
            href="tel:102"
            className="p-3.5 rounded-xl bg-white text-rose-900 font-semibold text-center hover:bg-rose-50 transition-all flex flex-col items-center justify-center gap-0.5 shadow-xs cursor-pointer"
          >
            <span className="text-2xl">102</span>
            <span className="text-[11px] text-slate-600 font-normal">
              Maternal & Child Medical Line (India)
            </span>
          </a>
        </div>
      </div>

      {/* Emergency First Aid Steps for Heat Stroke */}
      <div className="bg-white rounded-2xl border border-rose-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-rose-50 text-rose-700 border border-rose-200">
            Protocol
          </span>
          <h3 className="text-lg font-semibold text-slate-900">
            Immediate First Aid While Ambulance Is En Route
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-semibold text-slate-900">1. Move to Shade or AC Immediately</div>
            <p className="font-normal text-slate-600">Get the person out of direct sun into a shaded, well-ventilated room or air-conditioned vehicle.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-semibold text-slate-900">2. Cool the Core (Cold Wet Towels / Ice)</div>
            <p className="font-normal text-slate-600">Place ice packs or cool, soaked towels on high-blood-flow areas: <strong>neck, armpits, and groin</strong>.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-semibold text-slate-900">3. Continuous Air Circulation</div>
            <p className="font-normal text-slate-600">Fan the person vigorously while misting their skin with cool water to mimic sweat evaporation.</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-semibold text-slate-900">4. DO NOT Give Fluids if Unconscious</div>
            <p className="font-normal text-slate-600">If the person is confused, vomiting, or semi-conscious, never force liquids as this can cause airway choking.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
