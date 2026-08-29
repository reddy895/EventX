import React from 'react';
import { Check, Zap, Crown, Award, Users } from 'lucide-react';

const tiers = [
  {
    id: 'REGULAR',
    name: 'General Admission',
    price: 'Free',
    badge: 'Standard',
    icon: Users,
    color: 'border-slate-200 hover:border-blue-400',
    perks: ['Full 48-hr Hackathon Access', 'Discord & Slack Channels', 'Swag Kit & Meals Included', 'Mentor Office Hours'],
  },
  {
    id: 'EARLY_BIRD',
    name: 'Early Bird Hacker',
    price: 'Free',
    badge: 'Popular',
    icon: Zap,
    color: 'border-blue-300 hover:border-blue-500 bg-blue-50/20',
    perks: ['Priority Team Matching Queue', 'Early Workshop Access', 'Exclusive PromptX T-Shirt', 'All Standard Perks'],
  },
  {
    id: 'VIP',
    name: 'VIP Builder & Founder',
    price: 'Free',
    badge: 'Exclusive',
    icon: Crown,
    color: 'border-indigo-300 hover:border-indigo-500 bg-indigo-50/20',
    perks: ['Private VC Pitch Room Access', 'Dedicated High-Speed WiFi Desk', 'VIP Lounge & Coffee Bar', '1-on-1 Judge Feedback'],
  },
  {
    id: 'SPONSOR',
    name: 'Corporate & Sponsor Guest',
    price: 'Free',
    badge: 'Partner',
    icon: Award,
    color: 'border-teal-300 hover:border-teal-500 bg-teal-50/20',
    perks: ['Talent Sourcing Directory', 'Judging Observation Pass', 'Demo Booth Space', 'Opening Keynote Reserved Seating'],
  },
];

export const TicketTierSelector = ({ selectedTier, onSelectTier }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {tiers.map((tier) => {
        const Icon = tier.icon;
        const isSelected = selectedTier === tier.id;

        return (
          <div
            key={tier.id}
            onClick={() => onSelectTier(tier.id)}
            className={`cursor-pointer rounded-xl p-5 border-2 transition-all shadow-subtle ${
              isSelected
                ? 'border-blue-600 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-card'
                : tier.color
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{tier.name}</h4>
                  <p className="text-xs text-slate-500">{tier.badge}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-900">{tier.price}</span>
            </div>

            <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
              {tier.perks.map((perk, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                  <Check className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
};
