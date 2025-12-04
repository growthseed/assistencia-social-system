import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { CMSSetting } from '@/integrations/supabase/types';
import { RoleGuard } from '@/components/RoleGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Save,
  Settings,
  Globe,
  Phone,
  Share2,
  FileText,
  Loader2
} from 'lucide-react';

const SettingsManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_settings')
        .select('*');
      
      if (error) throw error;
      
      const settingsMap: Record<string, string> = {};
      (data || []).forEach(item => {
        // Remove aspas do JSON se for string
        const value = item.value;
        settingsMap[item.key] = typeof value === 'string' ? value : JSON.stringify(value);
      });
      
      setSettings(settingsMap);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar configurações',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(settings).map(([key, value]) => ({
        key,
        value: JSON.stringify(value),
        updated_at: new Date().toISOString(),
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('cms_settings')
          .update({ value: update.value, updated_at: update.updated_at })
          .eq('key', update.key);
        
        if (error) throw error;
      }
      
      toast({
        title: 'Configurações salvas',
        description: 'As configurações foram atualizadas com sucesso.',
      });
    } catch (error: any) {
      toast({
        title: 'Erro ao salvar',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <RoleGuard requireAdmin>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </RoleGuard>
    );
  }

  return (
    <RoleGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/cms')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-heading font-bold">Configurações do Site</h1>
              <p className="text-muted-foreground">Configure as informações gerais do sistema</p>
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Salvar Tudo
            </Button>
          </div>

          {/* Tabs de Configurações */}
          <Tabs defaultValue="geral" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 max-w-2xl">
              <TabsTrigger value="geral" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Geral
              </TabsTrigger>
              <TabsTrigger value="contato" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Contato
              </TabsTrigger>
              <TabsTrigger value="social" className="flex items-center gap-2">
                <Share2 className="h-4 w-4" />
                Redes Sociais
              </TabsTrigger>
              <TabsTrigger value="textos" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Textos
              </TabsTrigger>
            </TabsList>

            {/* Tab Geral */}
            <TabsContent value="geral">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Informações Gerais
                  </CardTitle>
                  <CardDescription>
                    Configure o nome e descrição do site
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="site_name">Nome do Site</Label>
                    <Input
                      id="site_name"
                      value={settings.site_name || ''}
                      onChange={(e) => handleChange('site_name', e.target.value)}
                      placeholder="Bom Samaritano"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site_description">Descrição do Site</Label>
                    <Textarea
                      id="site_description"
                      value={settings.site_description || ''}
                      onChange={(e) => handleChange('site_description', e.target.value)}
                      placeholder="Sistema de Relatórios da Assistência Social"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab Contato */}
            <TabsContent value="contato">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    Informações de Contato
                  </CardTitle>
                  <CardDescription>
                    Configure as informações de contato exibidas no rodapé
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_email">Email de Contato</Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={settings.contact_email || ''}
                      onChange={(e) => handleChange('contact_email', e.target.value)}
                      placeholder="contato@exemplo.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_phone">Telefone</Label>
                    <Input
                      id="contact_phone"
                      value={settings.contact_phone || ''}
                      onChange={(e) => handleChange('contact_phone', e.target.value)}
                      placeholder="(11) 0000-0000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_address">Endereço</Label>
                    <Textarea
                      id="contact_address"
                      value={settings.contact_address || ''}
                      onChange={(e) => handleChange('contact_address', e.target.value)}
                      placeholder="Rua, Número - Bairro, Cidade - UF"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab Redes Sociais */}
            <TabsContent value="social">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="h-5 w-5" />
                    Redes Sociais
                  </CardTitle>
                  <CardDescription>
                    Configure os links das redes sociais
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="social_facebook">Facebook</Label>
                    <Input
                      id="social_facebook"
                      value={settings.social_facebook || ''}
                      onChange={(e) => handleChange('social_facebook', e.target.value)}
                      placeholder="https://facebook.com/suapagina"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="social_instagram">Instagram</Label>
                    <Input
                      id="social_instagram"
                      value={settings.social_instagram || ''}
                      onChange={(e) => handleChange('social_instagram', e.target.value)}
                      placeholder="https://instagram.com/suapagina"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="social_youtube">YouTube</Label>
                    <Input
                      id="social_youtube"
                      value={settings.social_youtube || ''}
                      onChange={(e) => handleChange('social_youtube', e.target.value)}
                      placeholder="https://youtube.com/seucanal"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab Textos */}
            <TabsContent value="textos">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Textos da Página Inicial
                  </CardTitle>
                  <CardDescription>
                    Configure os textos exibidos na página inicial
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="hero_title">Título do Banner Principal</Label>
                    <Input
                      id="hero_title"
                      value={settings.hero_title || ''}
                      onChange={(e) => handleChange('hero_title', e.target.value)}
                      placeholder="Transformando Vidas com Amor"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero_subtitle">Subtítulo do Banner</Label>
                    <Textarea
                      id="hero_subtitle"
                      value={settings.hero_subtitle || ''}
                      onChange={(e) => handleChange('hero_subtitle', e.target.value)}
                      placeholder="Descrição do sistema..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="about_text">Texto "Sobre Nós"</Label>
                    <Textarea
                      id="about_text"
                      value={settings.about_text || ''}
                      onChange={(e) => handleChange('about_text', e.target.value)}
                      placeholder="Descrição sobre o projeto..."
                      rows={5}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </RoleGuard>
  );
};

export default SettingsManagement;
