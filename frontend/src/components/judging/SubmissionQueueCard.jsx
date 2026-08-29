import React from 'react';
import { Badge } from '../common/Badge';
import { ExternalLink, Github, CheckCircle2, Award, ArrowRight } from 'lucide-react';

export const SubmissionQueueCard = ({ submission, onScore, isAnonymous = false }) => {
  const { title, description, category, projectUrl, repositoryUrl, team, hasJudged, myScore, averageScore, scoreCount } = submission;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle hover:shadow-card transition-all flex flex-col justify-between">
      <div>
        {/* Header & Status */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="indigo" size="sm">{category || 'Hackathon Project'}</Badge>
            {hasJudged && (
              <Badge variant="teal" size="sm" className="font-semibold">
                <CheckCircle2 className="w-3 h-3" /> Judged ({myScore?.total || 0}/100)
              </Badge>
            )}
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-slate-500">Average:</span>
            <span className="ml-1 text-sm font-bold text-slate-900">{averageScore || 0}/100</span>
            <span className="text-[10px] text-slate-400 block">({scoreCount || 0} reviews)</span>
          </div>
        </div>

        {/* Project Title & Anonymous Team Indicator */}
        <h3 className="font-bold text-base text-slate-900 mb-1">{title}</h3>
        <p className="text-xs font-semibold text-blue-600 mb-2">
          {isAnonymous ? '🕶️ Team: [Anonymous in Bias-Free Mode]' : `Team: ${team?.name || 'Assigned Team'}`}
        </p>

        {/* Description */}
        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">{description}</p>

        {/* Links */}
        <div className="flex items-center gap-3 mb-4 text-xs font-medium">
          {projectUrl && (
            <a
              href={projectUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-blue-600 hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Demo</span>
            </a>
          )}
          {repositoryUrl && (
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-slate-700 hover:text-slate-900"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Repository</span>
            </a>
          )}
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-3 border-t border-slate-100">
        <button
          onClick={() => onScore(submission)}
          className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            hasJudged
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm hover:shadow'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>{hasJudged ? 'Update Rubric Score' : 'Evaluate & Score Project'}</span>
          <ArrowRight className="w-3 h-3 ml-1" />
        </button>
      </div>
    </div>
  );
};
