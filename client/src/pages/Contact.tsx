import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Contact() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({
    visitorName: "",
    visitorEmail: "",
    subject: "",
    message: "",
  });

  const sendMessage = trpc.contact.send.useMutation({
    onSuccess: () => {
      toast.success("Mensagem enviada com sucesso!");
      setFormData({ visitorName: "", visitorEmail: "", subject: "", message: "" });
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao enviar mensagem");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name as keyof typeof formData]: value }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b-2 border-primary bg-card">
        <div className="container flex items-center justify-between py-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="text-foreground hover:text-primary"
          >
            ← VOLTAR
          </Button>
          <h1 className="text-2xl font-bold glow-secondary">CONTATO</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      {/* Main Content */}
      <section className="py-12">
        <div className="container max-w-2xl">
          <div className="arcade-card">
            <h2 className="text-3xl font-bold mb-6 glow-primary">ENVIE UMA MENSAGEM</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2">NOME</label>
                <input
                  type="text"
                  name="visitorName"
                  value={formData.visitorName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-input border-2 border-primary text-foreground focus:outline-none focus:border-secondary"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">E-MAIL</label>
                <input
                  type="email"
                  name="visitorEmail"
                  value={formData.visitorEmail}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-input border-2 border-primary text-foreground focus:outline-none focus:border-secondary"
                  placeholder="seu@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">ASSUNTO</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-input border-2 border-primary text-foreground focus:outline-none focus:border-secondary"
                  placeholder="Assunto da mensagem"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">MENSAGEM</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-2 bg-input border-2 border-primary text-foreground focus:outline-none focus:border-secondary resize-none"
                  placeholder="Sua mensagem aqui..."
                />
              </div>

              <Button
                type="submit"
                disabled={sendMessage.isPending}
                className="w-full btn-pixel"
              >
                {sendMessage.isPending ? "ENVIANDO..." : "ENVIAR MENSAGEM"}
              </Button>
            </form>
          </div>

          {/* Info Section */}
          <div className="arcade-card mt-8">
            <h3 className="text-2xl font-bold mb-4 glow-secondary">INFORMAÇÕES</h3>
            <div className="space-y-4">
              <div>
                <p className="font-bold text-primary">📧 E-MAIL</p>
                <p className="text-muted-foreground">contato@8bitbeats.com</p>
              </div>
              <div>
                <p className="font-bold text-secondary">🎵 ENCOMENDAS</p>
                <p className="text-muted-foreground">Solicite trilhas personalizadas para seu projeto</p>
              </div>
              <div>
                <p className="font-bold text-accent">💬 REDES SOCIAIS</p>
                <p className="text-muted-foreground">Twitter • Instagram • GitHub</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-primary bg-card py-8 mt-12">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2026 8-BIT ARCADE BEATS. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
