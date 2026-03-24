import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Music, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Gallery() {
  const [, navigate] = useLocation();
  const [currentTrackId, setCurrentTrackId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const { data: musics = [], isLoading } = trpc.music.list.useQuery();
  const { data: ratings = [] } = trpc.rating.getAll.useQuery();

  const currentTrack = musics?.find((m: any) => m.id === currentTrackId);

  const getAverageRating = (musicId: number) => {
    const musicRatings = ratings?.filter((r: any) => r.musicId === musicId) || [];
    if (musicRatings.length === 0) return 0;
    return (musicRatings.reduce((sum: number, r: any) => sum + r.rating, 0) / musicRatings.length).toFixed(1);
  };

  const handlePlayPause = (musicId: number, audioUrl: string) => {
    if (currentTrackId === musicId && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    } else {
      setCurrentTrackId(musicId);
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
      }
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
          <h1 className="text-2xl font-bold glow-primary">GALERIA DE MÚSICAS</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      {/* Main Content */}
      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-2xl glow-secondary">CARREGANDO...</p>
            </div>
          ) : musics.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-2xl glow-accent">NENHUMA MÚSICA DISPONÍVEL</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {musics.map((music: any) => (
                <div key={music.id} className="arcade-card">
                  {/* Cover Image */}
                  <div className="mb-4 aspect-square bg-card border-2 border-primary flex items-center justify-center">
                    {music.coverImageUrl ? (
                      <img
                        src={music.coverImageUrl}
                        alt={music.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Music className="w-16 h-16 text-primary opacity-50" />
                    )}
                  </div>

                  {/* Track Info */}
                  <h3 className="text-xl font-bold mb-2 glow-primary">{music.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{music.description}</p>

                  {/* Tags */}
                  {music.tags && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {JSON.parse(music.tags).map((tag: string) => (
                        <span key={tag} className="text-xs bg-primary text-primary-foreground px-2 py-1">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-warning">⭐</span>
                    <span className="text-sm">{getAverageRating(music.id)}/5</span>
                  </div>

                  {/* Play Button */}
                  <Button
                    onClick={() => handlePlayPause(music.id, music.audioUrl)}
                    className="w-full btn-pixel mb-2"
                  >
                    {currentTrackId === music.id && isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" /> PAUSAR
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" /> OUVIR
                      </>
                    )}
                  </Button>

                  {/* Rate Button */}
                  <Button
                    onClick={() => navigate(`/contact?musicId=${music.id}`)}
                    variant="outline"
                    className="w-full border-2 border-secondary text-secondary"
                  >
                    AVALIAR
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Player Bar */}
      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t-2 border-primary">
          <div className="container py-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <h3 className="font-bold glow-primary">{currentTrack.title}</h3>
                <p className="text-sm text-muted-foreground">{currentTrack.description}</p>
              </div>
              <audio
                ref={audioRef}
                onEnded={() => setIsPlaying(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t-2 border-primary bg-card py-8 mt-12">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2026 8-BIT ARCADE BEATS. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
