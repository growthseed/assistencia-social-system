import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: Rota não encontrada:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-assistencia-blue/10 via-background to-assistencia-turquesa/10 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Logo */}
        <img 
          src="/images/icon-iasdmr.png" 
          alt="IASDMR" 
          className="w-20 h-20 mx-auto mb-6 opacity-50"
        />
        
        {/* Número 404 */}
        <h1 className="text-8xl font-heading font-bold text-assistencia-blue/20 mb-4">
          404
        </h1>
        
        {/* Mensagem */}
        <h2 className="text-2xl font-heading font-semibold text-foreground mb-2">
          Página não encontrada
        </h2>
        <p className="text-muted-foreground mb-8">
          A página que você está procurando não existe ou foi movida.
        </p>
        
        {/* Botões */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button 
            variant="outline" 
            onClick={() => navigate(-1)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <Button 
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <Home className="w-4 h-4" />
            Página Inicial
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
