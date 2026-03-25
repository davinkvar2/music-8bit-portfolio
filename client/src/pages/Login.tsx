import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Login() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao fazer login");
      }

      const data = await response.json();
      toast.success("Login realizado com sucesso!");
      
      // Redirect to admin panel
      setTimeout(() => {
        navigate("/admin");
      }, 500);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao fazer login";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
      {/* Background pixels */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-8 h-8 bg-primary opacity-30"></div>
        <div className="absolute bottom-20 right-20 w-12 h-12 bg-accent opacity-20"></div>
        <div className="absolute top-1/3 right-10 w-6 h-6 bg-warning opacity-25"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-2 glow-accent" style={{ textShadow: "0 0 20px rgba(0, 255, 255, 0.5)" }}>
            KELSIER
          </h1>
          <p className="text-xl text-primary mb-2">8-BIT MUSIC COMPOSER</p>
          <div className="h-1 w-32 bg-gradient-to-r from-primary to-accent mx-auto mb-4"></div>
          <p className="text-foreground/80">Painel de Administração</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 border-2 border-primary">
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-foreground mb-2">
              E-MAIL
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              disabled={loading}
              className="bg-background border-2 border-primary text-foreground placeholder:text-foreground/50 focus:border-accent"
            />
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-foreground mb-2">
              SENHA
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
              className="bg-background border-2 border-primary text-foreground placeholder:text-foreground/50 focus:border-accent"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-900/20 border-2 border-red-500 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-accent text-background font-bold text-lg border-2 border-primary hover:border-accent transition-all"
          >
            {loading ? "AUTENTICANDO..." : "ENTRAR"}
          </Button>

          {/* Back Button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/")}
            disabled={loading}
            className="w-full py-3 bg-background border-2 border-foreground text-foreground hover:bg-foreground/10 font-bold"
          >
            VOLTAR
          </Button>
        </form>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-foreground/60">
          <p>Acesso exclusivo para administrador</p>
        </div>
      </div>
    </div>
  );
}
