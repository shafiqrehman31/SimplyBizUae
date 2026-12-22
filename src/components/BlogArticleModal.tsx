import { X } from 'lucide-react';
import type { BlogPost } from '../types';

interface BlogArticleModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onRequestConsultation: () => void;
}

export function BlogArticleModal({ post, onClose, onRequestConsultation }: BlogArticleModalProps) {
  if (!post) return null;

  const paragraphs = post.content.split('\n').filter((line) => line.trim().length > 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[86vh] flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-1">
              {post.category} · {post.readTime} · {post.publishedAt}
            </p>
            <h2 id="article-modal-title" className="text-xl font-bold text-[#007D9E] leading-snug">
              {post.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1">By {post.author}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article reader"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed">
          {paragraphs.map((line, idx) => {
            if (line.startsWith('**') && line.endsWith('**')) {
              return (
                <h3 key={idx} className="text-base font-bold text-[#007D9E] pt-2">
                  {line.replace(/\*\*/g, '')}
                </h3>
              );
            }
            const cleanLine = line.replace(/\*\*/g, '');
            return (
              <p key={idx} className="leading-relaxed">
                {cleanLine}
              </p>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-600">Need tailored advice for your activity?</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestConsultation();
            }}
            className="px-4 py-2 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Speak to an Advisor
          </button>
        </div>
      </div>
    </div>
  );
}
