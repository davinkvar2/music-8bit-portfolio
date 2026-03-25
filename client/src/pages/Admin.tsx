import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Upload, Music, Trash2, LogOut } from "lucide-react";

export default function Admin() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"musics" | "messages">("musics");
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    tags: "",
    audioFile: null as File | null,
    coverFile: null as File | null,
  });

  const { data: musics, refetch: refetchMusics } = trpc.music.list.useQuery();
  const { data: messages, refetch: refetchMessages } = trpc.contact.list.useQuery();
  const createMusicMutation = trpc.music.create.useMutation();
  const deleteMusicMutation = trpc.music.delete.useMutation();
  const markMessageAsReadMutation = trpc.contact.markAsRead.useMutation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        CARREGANDO...
      </div>
    );
  }

  if (!user) {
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

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFormData({ ...formData, audioFile: e.target.files[0] });
      toast.success(`Áudio selecionado: ${e.target.files[0].name}`);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFormData({ ...formData, coverFile: e.target.files[0] });
      toast.success(`Capa selecionada: ${e.target.files[0].name}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.audioFile) {
      toast.error("Título e arquivo de áudio são obrigatórios");
      return;
    }

    setUploading(true);

    try {
      // TODO: Upload files to S3 and get URLs
      // For now, we'll use placeholder URLs
      const audioUrl = URL.createObjectURL(formData.audioFile);
      const coverUrl = formData.coverFile ? URL.createObjectURL(formData.coverFile) : undefined;

      await createMusicMutation.mutateAsync({
        title: formData.title,
        description: formData.description || undefined,
        tags: formData.tags || undefined,
        audioUrl,
        audioKey: `audio-${Date.now()}`,
        coverImageUrl: coverUrl,
        coverImageKey: coverUrl ? `cover-${Date.now()}` : undefined,
        duration: 0,
      });

      toast.success("Música adicionada com sucesso!");
      setFormData({ title: "", description: "", tags: "", audioFile: null, coverFile: null });
      setShowForm(false);
      refetchMusics();
    } catch (error) {
      toast.error("Erro ao adicionar música");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMusic = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar esta música?")) return;

    try {
      await deleteMusicMutation.mutateAsync({ id });
      toast.success("Música deletada com sucesso!");
      refetchMusics();
    } catch (error) {
      toast.error("Erro ao deletar música");
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await markMessageAsReadMutation.mutateAsync({ id });
      refetchMessages();
    } catch (error) {
      toast.error("Erro ao marcar mensagem como lida");
    }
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
          <h1 className="text-2xl font-bold glow-accent">PAINEL ADMINISTRATIVO</h1>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300 flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            SAIR
          </Button>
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
              MENSAGENS ({messages?.length || 0})
            </Button>
          </div>

          {/* Musics Tab */}
          {activeTab === "musics" && (
            <div>
              <div className="mb-8">
                <Button
                  onClick={() => setShowForm(!showForm)}
                  className="btn-pixel flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  {showForm ? "CANCELAR" : "+ ADICIONAR MÚSICA"}
                </Button>
              </div>

              {showForm && (
                <div className="arcade-card mb-8 p-6 border-2 border-primary">
                  <h2 className="text-2xl font-bold mb-6 glow-primary">ADICIONAR NOVA MÚSICA</h2>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title */}
                    <div>
                      <label className="block text-sm font-bold mb-2">TÍTULO *</label>
                      <Input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Nome da música"
                        required
                        disabled={uploading}
                        className="bg-background border-2 border-primary"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-bold mb-2">DESCRIÇÃO</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Descrição da música..."
                        disabled={uploading}
                        className="w-full bg-background border-2 border-primary text-foreground p-2 rounded"
                        rows={3}
                      />
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-bold mb-2">TAGS (separadas por vírgula)</label>
                      <Input
                        type="text"
                        value={formData.tags}
                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                        placeholder="8-bit, arcade, retro"
                        disabled={uploading}
                        className="bg-background border-2 border-primary"
                      />
                    </div>

                    {/* Audio File */}
                    <div>
                      <label className="block text-sm font-bold mb-2">ARQUIVO DE ÁUDIO *</label>
                      <div className="flex items-center gap-2">
                        <Input
                          ref={audioInputRef}
                          type="file"
                          accept="audio/*"
                          onChange={handleAudioChange}
                          required
                          disabled={uploading}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          disabled={uploading}
                          className="border-2 border-primary bg-background hover:bg-primary/20"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          SELECIONAR ÁUDIO
                        </Button>
                        {formData.audioFile && (
                          <span className="text-sm text-accent">{formData.audioFile.name}</span>
                        )}
                      </div>
                    </div>

                    {/* Cover Image */}
                    <div>
                      <label className="block text-sm font-bold mb-2">IMAGEM DE CAPA</label>
                      <div className="flex items-center gap-2">
                        <Input
                          ref={coverInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleCoverChange}
                          disabled={uploading}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          onClick={() => coverInputRef.current?.click()}
                          disabled={uploading}
                          className="border-2 border-primary bg-background hover:bg-primary/20"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          SELECIONAR IMAGEM
                        </Button>
                        {formData.coverFile && (
                          <span className="text-sm text-accent">{formData.coverFile.name}</span>
                        )}
                      </div>
                    </div>

                    {/* Submit */}
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={uploading}
                        className="btn-pixel flex-1"
                      >
                        {uploading ? "ENVIANDO..." : "ADICIONAR MÚSICA"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Musics List */}
              <div className="space-y-4">
                {musics && musics.length > 0 ? (
                  musics.map((music: any) => (
                    <div key={music.id} className="arcade-card p-4 flex justify-between items-center border-2 border-primary">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Music className="w-5 h-5 text-primary" />
                          <h3 className="text-xl font-bold glow-primary">{music.title}</h3>
                        </div>
                        <p className="text-muted-foreground text-sm">{music.description}</p>
                        {music.tags && (
                          <div className="flex gap-2 mt-2">
                            {music.tags.split(",").map((tag: string, i: number) => (
                              <span key={i} className="text-xs bg-primary/20 px-2 py-1 rounded">
                                {tag.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <Button
                        onClick={() => handleDeleteMusic(music.id)}
                        variant="destructive"
                        className="ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Nenhuma música adicionada ainda.</p>
                    <p className="text-sm">Clique em "+ ADICIONAR MÚSICA" para começar!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === "messages" && (
            <div className="space-y-4">
              {messages && messages.length > 0 ? (
                messages.map((msg: any) => (
                  <div
                    key={msg.id}
                    className={`arcade-card p-4 border-2 ${msg.read ? "border-foreground/30" : "border-accent"}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-lg font-bold glow-primary">{msg.visitorName}</h3>
                        <p className="text-sm text-muted-foreground">{msg.visitorEmail}</p>
                      </div>
                      {!msg.read && (
                        <Button
                          onClick={() => handleMarkAsRead(msg.id)}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                        >
                          MARCAR COMO LIDA
                        </Button>
                      )}
                    </div>
                    <h4 className="font-bold mb-2 text-accent">{msg.subject}</h4>
                    <p className="text-foreground/80 whitespace-pre-wrap">{msg.message}</p>
                    <p className="text-xs text-muted-foreground mt-4">
                      {new Date(msg.createdAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p>Nenhuma mensagem recebida ainda.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
