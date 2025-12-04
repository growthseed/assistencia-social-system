import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { z } from 'zod';
import { ArrowLeft, Lock, Mail } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

const Auth = () => {
  const { signIn, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    try {
      loginSchema.parse(loginForm);
      setIsLoading(true);
      const { error } = await signIn(loginForm.email, loginForm.password);
      if (!error) {
        navigate('/dashboard');
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: any = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0]] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Lado Esquerdo - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa relative overflow-hidden">
        {/* Padrões decorativos */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-assistencia-turquesa rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo no topo */}
          <div>
            <img 
              src="/images/logo-assistencia-social.png" 
              alt="Bom Samaritano - Assistência Social IASDMR" 
              className="h-16 w-auto brightness-0 invert"
            />
          </div>

          {/* Conteúdo central */}
          <div className="space-y-6 max-w-md">
            <h1 className="text-4xl font-heading font-bold leading-tight">
              Sistema de Relatórios Assistenciais
            </h1>
            <p className="text-white/80 text-lg">
              Gerencie e acompanhe todas as atividades de assistência social 
              da sua igreja de forma integrada e organizada.
            </p>
            
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="text-2xl font-bold">50+</div>
                <div className="text-sm text-white/70">Igrejas Ativas</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="text-2xl font-bold">1.200+</div>
                <div className="text-sm text-white/70">Famílias Atendidas</div>
              </div>
            </div>
          </div>

          {/* Rodapé */}
          <div className="text-white/50 text-sm">
            © 2025 Bom Samaritano - IASDMR
          </div>
        </div>
      </div>

      {/* Lado Direito - Login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Botão Voltar */}
          <Button 
            variant="ghost" 
            className="mb-8"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao início
          </Button>

          {/* Logo Mobile */}
          <div className="lg:hidden text-center mb-8">
            <img 
              src="/images/logo-assistencia-social.png" 
              alt="Bom Samaritano" 
              className="h-16 w-auto mx-auto mb-4"
            />
          </div>

          {/* Card de Login */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1 text-center pb-2">
              <div className="mx-auto w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
                <Lock className="w-7 h-7 text-primary" />
              </div>
              <CardTitle className="text-2xl font-heading">Acessar Sistema</CardTitle>
              <CardDescription>
                Entre com suas credenciais para continuar
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      required
                    />
                  </div>
                  {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      required
                    />
                  </div>
                  {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                </div>
                
                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>

              {/* Informação sobre cadastro */}
              <div className="mt-6 pt-6 border-t">
                <p className="text-center text-sm text-muted-foreground">
                  Não tem uma conta?{' '}
                  <span className="text-foreground font-medium">
                    Entre em contato com o administrador da sua associação.
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Footer Mobile */}
          <p className="lg:hidden text-center text-muted-foreground text-sm mt-8">
            © 2025 Bom Samaritano - IASDMR
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
