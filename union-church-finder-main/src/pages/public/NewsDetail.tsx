import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Calendar, 
  Eye, 
  Loader2, 
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  Copy,
  Check,
  Newspaper
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

interface News {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  category: string | null;
  is_featured: boolean;
  published_at: string;
  views_count: number;
}

const NewsDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [news, setNews] = useState<News | null>(null);
  const [relatedNews, setRelatedNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadNews = async () => {
      if (!slug) return;

      try {
        // Carregar notícia
        const { data, error } = await supabase
          .from('cms_news')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .single();

        if (error) throw error;
        setNews(data);

        // Incrementar visualizações
        await supabase
          .from('cms_news')
          .update({ views_count: (data.views_count || 0) + 1 })
          .eq('id', data.id);

        // Carregar notícias relacionadas (mesma categoria)
        const { data: related } = await supabase
          .from('cms_news')
          .select('*')
          .eq('is_published', true)
          .eq('category', data.category)
          .neq('id', data.id)
          .order('published_at', { ascending: false })
          .limit(3);

        setRelatedNews(related || []);

      } catch (error) {
        console.error('Erro ao carregar notícia:', error);
        toast.error('Notícia não encontrada');
        navigate('/noticias');
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, [slug, navigate]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleShare = (platform: string) => {
    const text = news?.title || '';
    let url = '';

    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Link copiado!');
        setTimeout(() => setCopied(false), 2000);
        return;
    }

    if (url) {
      window.open(url, '_blank', 'width=600,height=400');
    }
  };

  const getCategoryColor = (category: string | null) => {
    switch (category) {
      case 'Missões': return 'bg-blue-500';
      case 'Campanhas': return 'bg-green-500';
      case 'Institucional': return 'bg-purple-500';
      case 'Eventos': return 'bg-amber-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Newspaper className="w-16 h-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Notícia não encontrada</h1>
        <p className="text-muted-foreground mb-4">A notícia que você procura não existe ou foi removida.</p>
        <Button onClick={() => navigate('/noticias')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Ver todas as notícias
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header simples */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/images/logo-assistencia-social.png" 
                alt="Bom Samaritano" 
                className="h-10 w-auto"
              />
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Início
              </Link>
              <Link to="/noticias" className="text-sm font-medium text-primary">
                Notícias
              </Link>
              <Link to="/eventos" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Eventos
              </Link>
            </nav>
            <Button onClick={() => navigate("/auth")} variant="default">
              Acessar Sistema
            </Button>
          </div>
        </div>
      </header>

      {/* Hero da notícia */}
      <div className="bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <Button 
            variant="ghost" 
            className="text-white bg-white/10 hover:text-white hover:bg-white/20 mb-6"
            onClick={() => navigate('/noticias')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para notícias
          </Button>

          <div className="max-w-4xl">
            {news.category && (
              <Badge className={`${getCategoryColor(news.category)} text-white mb-4`}>
                {news.category}
              </Badge>
            )}
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-white mb-6">
              {news.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-white/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {format(new Date(news.published_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>{news.views_count} visualizações</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Artigo principal */}
          <article className="lg:col-span-2">
            {news.image_url && (
              <img 
                src={news.image_url} 
                alt={news.title}
                className="w-full h-64 md:h-96 object-cover rounded-xl mb-8"
              />
            )}

            {news.excerpt && (
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed border-l-4 border-primary pl-4">
                {news.excerpt}
              </p>
            )}

            <div className="prose prose-lg max-w-none">
              {news.content?.split('\n\n').map((paragraph, index) => (
                <p key={index} className="text-foreground leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Compartilhar */}
            <div className="mt-12 pt-8 border-t">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Compartilhar esta notícia
              </h3>
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('facebook')}
                  className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                >
                  <Facebook className="w-4 h-4 mr-2" />
                  Facebook
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('twitter')}
                  className="hover:bg-sky-50 hover:text-sky-600 hover:border-sky-300"
                >
                  <Twitter className="w-4 h-4 mr-2" />
                  Twitter
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('linkedin')}
                  className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
                >
                  <Linkedin className="w-4 h-4 mr-2" />
                  LinkedIn
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('copy')}
                >
                  {copied ? (
                    <Check className="w-4 h-4 mr-2 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 mr-2" />
                  )}
                  Copiar link
                </Button>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Notícias relacionadas */}
            {relatedNews.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Notícias Relacionadas</h3>
                <div className="space-y-4">
                  {relatedNews.map((item) => (
                    <Card 
                      key={item.id} 
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => navigate(`/noticias/${item.slug}`)}
                    >
                      <CardContent className="p-4">
                        <Badge className={`${getCategoryColor(item.category)} text-white text-xs mb-2`}>
                          {item.category}
                        </Badge>
                        <h4 className="font-medium line-clamp-2 hover:text-primary transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-sm text-muted-foreground mt-2">
                          {format(new Date(item.published_at), "dd MMM yyyy", { locale: ptBR })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Voluntário */}
            <Card className="bg-gradient-to-br from-green-600 to-emerald-700 text-white border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Seja um Voluntário</h3>
                <p className="text-white/80 text-sm mb-4">
                  Faça parte da nossa equipe e ajude a transformar vidas através do Bom Samaritano.
                </p>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => navigate('/cadastro-voluntario')}
                >
                  Cadastre-se agora
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {/* Footer simples */}
      <footer className="bg-assistencia-dark text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white/60 text-sm">
            © 2025 Bom Samaritano - IASDMR. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default NewsDetail;
