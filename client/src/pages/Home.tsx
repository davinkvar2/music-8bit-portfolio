import { Button } from "@/components/ui/button";
import { Music, Mail, Github, Twitter } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Home() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b-2 border-primary bg-card">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <Music className="w-8 h-8 text-primary glow-primary" />
            <h1 className="text-lg md:text-2xl font-bold glow-primary">8-BIT BEATS</h1>
          </div>
          <div className="flex gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="text-foreground hover:text-primary"
            >
              HOME
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/gallery")}
              className="text-foreground hover:text-primary"
            >
              GALERIA
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/contact")}
              className="text-foreground hover:text-primary"
            >
              CONTATO
            </Button>
            {user ? (
              <Button
                variant="ghost"
                onClick={() => navigate("/admin")}
                className="text-accent hover:text-warning"
              >
                ADMIN
              </Button>
            ) : (
              <Button
                variant="ghost"
                onClick={() => navigate("/login")}
                className="text-accent hover:text-warning"
              >
                LOGIN
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Floating pixel elements background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-16 h-16 border-2 border-primary pixel-float"></div>
          <div className="absolute top-32 right-20 w-12 h-12 border-2 border-secondary pixel-float" style={{ animationDelay: "0.5s" }}></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 border-2 border-accent pixel-float" style={{ animationDelay: "1s" }}></div>
          <div className="absolute bottom-32 right-1/4 w-14 h-14 border-2 border-warning pixel-float" style={{ animationDelay: "1.5s" }}></div>
        </div>

        <div className="container relative z-10 text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 glow-primary">
              WELCOME TO
            </h1>
            <h2 className="text-4xl md:text-6xl font-bold glow-secondary">
              8-BIT ARCADE BEATS
            </h2>
          </div>

          <p className="text-lg md:text-2xl mb-8 text-muted-foreground max-w-2xl mx-auto">
            Trilhas sonoras retrô para seus jogos. Explore uma coleção de músicas 8-bit originais inspiradas na era dourada dos arcades.
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center mb-12">
            <Button
              onClick={() => navigate("/gallery")}
              className="btn-pixel text-lg"
            >
              EXPLORAR GALERIA
            </Button>
            <Button
              onClick={() => navigate("/contact")}
              variant="outline"
              className="border-2 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground text-lg"
            >
              ENTRAR EM CONTATO
            </Button>
          </div>

          {/* Creator Info */}
          <div className="arcade-card max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4 glow-primary">SOBRE O CRIADOR</h3>
            <p className="text-foreground mb-4">
              Compositor e produtor de trilhas sonoras 8-bit para jogos indie. Especializado em criar atmosferas retrô autênticas que capturam a essência da era clássica dos videogames.
            </p>
            <div className="flex justify-center gap-6">
              <a href="mailto:contato@example.com" className="hover:text-primary transition">
                <Mail className="w-6 h-6" />
              </a>
              <a href="#" className="hover:text-primary transition">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="hover:text-primary transition">
                <Github className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-card border-t-2 border-primary">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-12 glow-secondary">RECURSOS</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="arcade-card text-center">
              <Music className="w-12 h-12 mx-auto mb-4 text-primary glow-primary" />
              <h3 className="text-xl font-bold mb-2">PLAYER INTEGRADO</h3>
              <p className="text-muted-foreground">Ouça as trilhas diretamente no site com controles simples e intuitivos.</p>
            </div>
            <div className="arcade-card text-center">
              <div className="w-12 h-12 mx-auto mb-4 text-secondary glow-secondary text-2xl">⭐</div>
              <h3 className="text-xl font-bold mb-2">AVALIAÇÕES</h3>
              <p className="text-muted-foreground">Avalie as músicas e compartilhe sua opinião com outros visitantes.</p>
            </div>
            <div className="arcade-card text-center">
              <Mail className="w-12 h-12 mx-auto mb-4 text-accent glow-accent" />
              <h3 className="text-xl font-bold mb-2">ENCOMENDAS</h3>
              <p className="text-muted-foreground">Solicite trilhas personalizadas para seu projeto ou jogo.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-primary bg-card py-8">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2026 8-BIT ARCADE BEATS. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
