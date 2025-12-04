import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight, 
  Calendar, 
  Loader2, 
  Search,
  Newspaper,
  Eye
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface News {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  image_url: string | null;
  category: string | null;
  is_featured: boolean;
  published_at: string;
  views_count: number;
}

const NewsList = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState<News[]>([]);
  const [featuredNews, setFeaturedNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ['Missões', 'Campanhas', 'Institucional', 'Eventos'];

  useEffect(() => {
    const loadNews = async () => {
      try {
        // Carregar todas as notícias publicadas
        const { data, error } = await supabase
          .from('cms_news')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false });

        if (error) throw error;

        // Separar destaque
        const featured = data?.find(n => n.is_featured);
        const regular = data?.filter(n => !n.is_featured || n.id !== featured?.id) || [];

        setFeaturedNews(featured || null);
        setNews(regular);

      } catch (error) {
        console.error('Erro ao carregar notícias:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, []);

  const getCategoryColor = (category: string | null) => {
    switch (category) {
      case 'Missões': return 'bg-blue-500';
      case 'Campanhas': return 'bg-green-500';
      case 'Institucional': return 'bg-purple-500';
      case 'Eventos': return 'bg-amber-500';
      default: return 'bg-gray-500';
    }
  };

  // Filtrar notícias
  const filteredNews = news.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.excerpt?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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

      {/* Hero */}
      <div className="bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
              Notícias
            </h1>
            <p className="text-white/80 text-lg">
              Acompanhe as últimas novidades das ações sociais do Bom Samaritano
            </p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Busca */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar notícias..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Categorias */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              Todas
            </Button>
            {categories.map((cat) => (
              <Button 
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container mx-auto px-4 pb-16">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Notícia em destaque */}
            {featuredNews && !searchTerm && !selectedCategory && (
              <Card 
                className="mb-12 overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/noticias/${featuredNews.slug}`)}
              >
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="h-64 md:h-auto bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center">
                    {featuredNews.image_url ? (
                      <img 
                        src={featuredNews.image_url} 
                        alt={featuredNews.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Newspaper className="w-24 h-24 text-assistencia-blue/40" />
                    )}
                  </div>
                  <CardContent className="p-8 flex flex-col justify-center">
                    <Badge className="w-fit mb-4 bg-amber-500 text-white">
                      Destaque
                    </Badge>
                    {featuredNews.category && (
                      <Badge className={`w-fit mb-2 ${getCategoryColor(featuredNews.category)} text-white`}>
                        {featuredNews.category}
                      </Badge>
                    )}
                    <h2 className="text-2xl md:text-3xl font-heading font-bold mb-4 hover:text-primary transition-colors">
                      {featuredNews.title}
                    </h2>
                    <p className="text-muted-foreground mb-4 line-clamp-3">
                      {featuredNews.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(featuredNews.published_at), "dd MMM yyyy", { locale: ptBR })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {featuredNews.views_count} views
                      </span>
                    </div>
                  </CardContent>
                </div>
              </Card>
            )}

            {/* Lista de notícias */}
            {filteredNews.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNews.map((item) => (
                  <Card 
                    key={item.id} 
                    className="overflow-hidden cursor-pointer hover:shadow-lg transition-all group"
                    onClick={() => navigate(`/noticias/${item.slug}`)}
                  >
                    <div className="h-48 bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Newspaper className="w-16 h-16 text-assistencia-blue/40" />
                      )}
                    </div>
                    <CardHeader>
                      {item.category && (
                        <Badge className={`w-fit ${getCategoryColor(item.category)} text-white`}>
                          {item.category}
                        </Badge>
                      )}
                      <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground line-clamp-2 mb-4">
                        {item.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(item.published_at), "dd MMM", { locale: ptBR })}
                        </span>
                        <Button variant="link" className="p-0 h-auto text-primary">
                          Ler mais <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Newspaper className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">Nenhuma notícia encontrada</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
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

export default NewsList;
