import { ExternalLink, Quote, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { getConfidenceColor, getIntegrationColor, truncate } from '@/lib/utils';
import type { QuerySource, ConfidenceScore } from '@/lib/types';

interface ChatSourcesProps {
  sources: QuerySource[];
  insights: string[];
  confidence: ConfidenceScore;
}

export function ChatSources({ sources, insights, confidence }: ChatSourcesProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleSources = expanded ? sources : sources.slice(0, 3);

  return (
    <div className="mt-3 space-y-3">
      {/* Confidence Badge */}
      <div className="flex items-center gap-2">
        <Badge variant={confidence === 'high' ? 'success' : confidence === 'medium' ? 'warning' : 'destructive'}>
          Confidence: {confidence.charAt(0).toUpperCase() + confidence.slice(1)}
        </Badge>
      </div>

      {/* Sources */}
      {sources.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Sources</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {visibleSources.map((source, i) => (
              <a
                key={i}
                href={source.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 p-2.5 rounded-xl border bg-card hover:bg-muted/50 transition-colors group"
              >
                <Quote className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate group-hover:text-rim-500 transition-colors">
                    {truncate(source.document, 40)}
                  </p>
                  <p className={`text-xs ${getIntegrationColor(source.platform)}`}>{source.platform}</p>
                </div>
                <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ))}
          </div>
          {sources.length > 3 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-xs text-rim-500 hover:text-rim-600 flex items-center gap-1"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? 'Show less' : `Show ${sources.length - 3} more sources`}
            </button>
          )}
        </div>
      )}

      {/* Key Insights */}
      {insights.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Key Insights</p>
          <ul className="space-y-1">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="w-1 h-1 rounded-full bg-rim-500 mt-2 shrink-0" />
                <span className="text-muted-foreground">{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
