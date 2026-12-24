import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, User } from 'lucide-react';
import { SKIN_ARTICLES } from '../../data/articles';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const article = SKIN_ARTICLES.find((a) => a.id === id);

  if (!article) {
    return (
      <Card>
        <p className="text-sm text-[#757575] mb-4">Article not found.</p>
        <Link to="/patient/articles">
          <Button variant="outline" size="sm">
            Back to Skin Guide
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/patient/articles">
        <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Skin Guide
        </Button>
      </Link>

      <Card padding="lg" className="space-y-6">
        <div className="space-y-3 border-b border-slate-100 pb-5">
          <Badge variant="purple">{article.category}</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1A2E] leading-tight">
            {article.title}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#757575]">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#8C45FF]" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
          </div>
        </div>

        <p className="text-base text-[#1A1A2E] font-medium leading-relaxed">{article.summary}</p>

        <div className="space-y-5">
          {article.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-lg font-bold text-[#1A1A2E] mb-1.5">{section.heading}</h3>
              <p className="text-sm text-[#757575] leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
