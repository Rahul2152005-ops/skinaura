import { Link } from 'react-router-dom';
import { BookOpen, Clock, User, ArrowRight } from 'lucide-react';
import { SKIN_ARTICLES } from '../../data/articles';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export default function ArticlesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Skin Health Guide</h2>
        <p className="text-sm text-[#757575] mt-1">
          Educational articles authored by dermatologists for everyday skin care and prevention.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {SKIN_ARTICLES.map((article) => (
          <Card
            key={article.id}
            className="flex flex-col hover:border-purple-200 transition-colors"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <Badge
                variant={
                  article.accent === 'pink'
                    ? 'red'
                    : article.accent === 'blue'
                      ? 'cyan'
                      : article.accent === 'green'
                        ? 'green'
                        : 'purple'
                }
              >
                {article.category}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-[#757575]">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
            </div>

            <h3 className="text-lg font-bold text-[#1A1A2E] mb-2">{article.title}</h3>
            <p className="text-sm text-[#757575] leading-relaxed mb-4 flex-1">
              {article.summary}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#757575]">
                <User className="w-3.5 h-3.5 text-[#8C45FF]" />
                {article.author}
              </span>
              <Link
                to={`/patient/articles/${article.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C45FF] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Read Article
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
