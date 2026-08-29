import React, { useState } from 'react';
import { Badge } from '../common/Badge';
import api from '../../utils/api';
import { Award, Check, EyeOff, Sparkles, ExternalLink, Github, MessageSquare, ThumbsUp, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const defaultCriteria = [
  {
    id: 'innovation',
    title: '1. Innovation & Novelty',
    weight: '20%',
    desc: 'Originality of the core insight & creative divergence from standard templates.',
  },
  {
    id: 'technicalComplexity',
    title: '2. Technical Architecture & Rigor',
    weight: '20%',
    desc: 'Engineering depth, API schemas, fault tolerance, and async pipeline quality.',
  },
  {
    id: 'designUX',
    title: '3. UI/UX Design & Polish',
    weight: '20%',
    desc: 'Typography hierarchy, responsive accessibility, and fluid micro-interactions.',
  },
  {
    id: 'impactFeasibility',
    title: '4. Impact & Domain Feasibility',
    weight: '20%',
    desc: 'Real-world problem severity, addressable market, and pilot readiness.',
  },
  {
    id: 'presentationDemo',
    title: '5. Demo Delivery & Polish',
    weight: '20%',
    desc: 'Conciseness of value proposition and live working demo execution.',
  },
];

export const RubricScoringForm = ({ submission, judgingCriteria, onScoreSubmitted, onCancel }) => {
  const activeCriteriaList = judgingCriteria && judgingCriteria.length > 0 ? judgingCriteria : defaultCriteria;
  const existingCriteria = submission?.myScore?.criteria || {};

  const [scores, setScores] = useState(() => {
    const initial = {};
    activeCriteriaList.forEach((c) => {
      initial[c.id] = existingCriteria[c.id]?.score || 16;
    });
    return initial;
  });

  const [feedback, setFeedback] = useState(submission?.myScore?.feedback || '');
  const [strengths, setStrengths] = useState(submission?.myScore?.strengths || '');
  const [improvements, setImprovements] = useState(submission?.myScore?.improvements || '');
  const [isAnonymous, setIsAnonymous] = useState(submission?.myScore?.isAnonymous || false);
  const [loading, setLoading] = useState(false);

  const totalCalculated = Object.values(scores).reduce((acc, curr) => acc + Number(curr || 0), 0);

  const handleScoreChange = (criteriaId, value) => {
    setScores((prev) => ({
      ...prev,
      [criteriaId]: Math.min(20, Math.max(0, Number(value))),
    }));
  };

  const handleLevelSelect = (criteriaId, levelNumber) => {
    const levelMap = { 1: 3, 2: 7, 3: 11, 4: 16, 5: 19 };
    handleScoreChange(criteriaId, levelMap[levelNumber] || 15);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const criteriaPayload = {};
      activeCriteriaList.forEach((c) => {
        criteriaPayload[c.id] = { score: scores[c.id] || 16, max: 20 };
      });

      const res = await api.post('/judging/score', {
        submissionId: submission.id,
        totalScore: totalCalculated,
        criteria: criteriaPayload,
        feedback,
        strengths,
        improvements,
        isAnonymous,
      });

      toast.success('Official score recorded successfully!');
      if (onScoreSubmitted) {
        onScoreSubmitted(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit score');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="app-card p-6 space-y-6 bg-white border-[#FFB09A] shadow-elevated">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-[#EDE4DE] gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="xs">EVALUATION RUBRIC</Badge>
            <span className="text-xs text-[#686868]">{submission?.category || 'General Track'}</span>
          </div>
          <h2 className="text-xl font-black text-[#171717]">{submission?.title}</h2>
          <p className="text-xs text-[#686868] mt-0.5 max-w-xl">
            {submission?.description}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#FFF9F5] p-3 rounded-xl border border-[#EDE4DE]">
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#999999] uppercase block">Total Score</span>
            <span className="text-2xl font-black text-[#E85D48] font-mono">
              {totalCalculated} <span className="text-xs text-[#999999] font-sans">/ 100</span>
            </span>
          </div>

          <Badge variant={totalCalculated >= 80 ? 'brand' : totalCalculated >= 60 ? 'warning' : 'default'} size="sm">
            {totalCalculated >= 85 ? 'Podium Contender' : totalCalculated >= 70 ? 'Strong Contender' : 'Needs Polish'}
          </Badge>
        </div>
      </div>

      {/* 5-Criteria Sliders Grid */}
      <div className="space-y-5">
        <h3 className="text-xs font-black uppercase tracking-wider text-[#171717]">
          Domain Evaluation Criteria (5 &times; 20 Points)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCriteriaList.map((crit) => {
            const currentVal = scores[crit.id] || 16;
            return (
              <div key={crit.id} className="p-4 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-[#171717]">{crit.title}</h4>
                    <p className="text-[11px] text-[#686868] mt-0.5 line-clamp-1">{crit.desc}</p>
                  </div>
                  <span className="font-mono font-black text-sm text-[#E85D48] bg-white px-2 py-0.5 rounded border border-[#EDE4DE]">
                    {currentVal} / 20
                  </span>
                </div>

                {/* Range Slider */}
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={currentVal}
                  onChange={(e) => handleScoreChange(crit.id, e.target.value)}
                  className="w-full h-2 bg-white rounded-lg appearance-none cursor-pointer accent-[#FF7A6B]"
                />

                {/* Quick Rating Selector Chips */}
                <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                  {[
                    { lvl: 1, label: 'Emerging' },
                    { lvl: 2, label: 'Basic' },
                    { lvl: 3, label: 'Solid' },
                    { lvl: 4, label: 'Advanced' },
                    { lvl: 5, label: 'Exceptional' },
                  ].map((item) => (
                    <button
                      key={item.lvl}
                      type="button"
                      onClick={() => handleLevelSelect(crit.id, item.lvl)}
                      className="py-1 px-1 rounded bg-white hover:bg-[#FFF0EA] border border-[#EDE4DE] hover:border-[#FFD2C5] font-medium text-[#686868] hover:text-[#E85D48] truncate transition-all shadow-subtle"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Qualitative Feedback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EDE4DE]">
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-[#171717]">Core Strengths & Highlights</label>
          <textarea
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            placeholder="Key architectural highlights, clinical/financial efficacy, or strong UX points..."
            rows={3}
            className="w-full p-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A] text-xs"
          />
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-[#171717]">Constructive Feedback & Next Steps</label>
          <textarea
            value={improvements}
            onChange={(e) => setImprovements(e.target.value)}
            placeholder="Areas for improvement before commercial deployment or pilot..."
            rows={3}
            className="w-full p-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A] text-xs"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-[#EDE4DE]">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-[#FFF9F5] hover:bg-white border border-[#EDE4DE] text-[#686868] hover:text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle"
        >
          Cancel
        </button>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>{loading ? 'Submitting...' : 'Submit Official Score'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
