import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Admin() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<"musics" | "messages">("musics");
  const [showForm, setShowForm] = useState(false);

  const { data: musics } = trpc.music.list.useQuery();
  const { data: messages } = trpc.contact.list.useQuery();

  if (loading) {
    return <div className="min-h-screen bg-background text-foreground flex items-center justify-center">CARREGANDO...</div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <h1 className="text-4xl font-bold mb-4 glow-accent">ACESSO NEGADO</h1>
        <p className="text-xl mb-8">Você não tem permissão para acessar esta página.</p>
        <Button onClick={() => navigate("/")} className="btn-pixel">
          VOLTAR PARA HOME
        </Button>
      </div>
    );
  }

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
          <h1 className="text-2xl font-bold glow-accent">PAINEL ADMINISTRATIVO</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b-2 border-primary">
            <Button
              onClick={() => setActiveTab("musics")}
              variant={activeTab === "musics" ? "default" : "ghost"}
              className={activeTab === "musics" ? "btn-pixel" : "text-foreground hover:text-primary"}
            >
              MÚSICAS
            </Button>
            <Button
              onClick={() => setActiveTab("messages")}
              variant={activeTab === "messages" ? "default" : "ghost"}
              className={activeTab === "messages" ? "btn-pixel" : "text-foreground hover:text-primary"}
            >
              MENSAGENS
            </Button>
          </div>

          {/* Musics Tab */}
          {activeTab === "musics" && (
            <div>
              <div className="mb-8">
                <Button
                  onClick={() => setShowForm(!showForm)}
                  className="btn-pixel"
                >
                  {showForm ? "CANCELAR" : "+ ADICIONAR MÚSICA"}
                </Button>
              </div>

              {showForm && (
                <div className="arcade-card mb-8">
                  <h2 className="text-2xl font-bold mb-6 glow-primary">ADICIONAR NOVA MÚSICA</h2>
                  <p className="text-muted-foreground">Formulário de upload será implementado aqui</p>
                </div>
              )}

              {/* Musics List */}
              <div className="space-y-4">
                {musics && musics.length > 0 ? (
                  musics.map((music: any) => (
                    <div key={music.id} className="arcade-card flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold glow-primary">{music.title}</h3>
                        <p className="text-muted-foreground">{music.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" className="border-2 border-secondary">
                          EDITAR
                        </Button>
                        <Button variant="outline" className="border-2 border-destructive">
                          DELETAR
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="arcade-card text-center">
                    <p className="text-2xl glow-secondary">NENHUMA MÚSICA ADICIONADA</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === "messages" && (
            <div className="space-y-4">
              {messages && messages.length > 0 ? (
                messages.map((message: any) => (
                  <div key={message.id} className="arcade-card">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold glow-primary">{message.subject}</h3>
                        <p className="text-sm text-muted-foreground">
                          De: {message.visitorName} ({message.visitorEmail})
                        </p>
                      </div>
                      <span className={`text-sm px-2 py-1 ${message.read ? "bg-muted" : "bg-primary text-primary-foreground"}`}>
                        {message.read ? "LIDA" : "NÃO LIDA"}
                      </span>
                    </div>
                    <p className="text-foreground mb-4">{message.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(message.createdAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                ))
              ) : (
                <div className="arcade-card text-center">
                  <p className="text-2xl glow-secondary">NENHUMA MENSAGEM RECEBIDA</p>
                </div>
              )}
            </div>
          )}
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
