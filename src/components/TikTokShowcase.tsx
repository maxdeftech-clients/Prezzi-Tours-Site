import { useEffect, useRef, useState } from "react";
import { IconBrandTiktok } from "@tabler/icons-react";
import { Play } from "lucide-react";
import { OptimizedImage } from "./OptimizedImage";
const videos = [
  {
    id: "7536638107702070541",
    title: "Jet Car & Jet Ski",
    description: "A little speed. A whole lot of sea.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.51.51_PM_407fb346.jpeg",
  },
  {
    id: "7664203207379275021",
    title: "ATV adventures",
    description: "Take the trail less travelled.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.47_PM_f3027268.jpeg",
  },
  {
    id: "7616861477164731662",
    title: "Your Jamaica adventure",
    description: "Good company, island memories.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg",
  },
  {
    id: "7548473033397259575",
    title: "Sand N Saddle",
    description: "From the saddle to the shoreline.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.05_PM_10571703.jpeg",
  },
  {
    id: "7547035420907883789",
    title: "Rick’s Café, Negril",
    description: "Stay for a little sunset magic.",
    photo: "/src/assets/images/tour_ricks_cafe_negril_1794812833533.jpg",
  },
  {
    id: "7540715710935321870",
    title: "Dolphin Cove",
    description: "Meet the island’s playful side.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.04_PM_13969ad5.jpeg",
  },
  {
    id: "7536959050605432078",
    title: "Bamboo rafting",
    description: "Slow down on the river.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg",
  },
  {
    id: "7536308404252462349",
    title: "Dunn’s River Falls",
    description: "One climb, a thousand smiles.",
    photo:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg",
  },
];
function VideoCard({ video }: { video: (typeof videos)[number] }) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) setPlaying(false);
      },
      { rootMargin: "150px" },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <article ref={ref} className="tiktok-card">
      <div className="tiktok-player">
        {playing ? (
          <iframe
            width="325"
            height="578"
            src={`https://www.tiktok.com/player/v1/${video.id}?embed_from=webapp_share&music_info=1&description=1&autoplay=1&muted=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            title={`Prezzi Tours TikTok: ${video.title}`}
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${video.title} on TikTok`}
          >
            <OptimizedImage
              src={video.photo}
              alt=""
              sizes="(max-width: 600px) 85vw, (max-width: 1000px) 43vw, 260px"
            />
            <span className="tiktok-preview-brand">
              <IconBrandTiktok size={16} /> PREZZI TOURS
            </span>
            <span className="tiktok-play">
              <Play size={23} fill="currentColor" />
            </span>
            <span className="tiktok-play-label">Watch our adventure</span>
          </button>
        )}
      </div>
      <div className="tiktok-card-copy">
        <h3>{video.title}</h3>
        <p>{video.description}</p>
        <a
          href={`https://www.tiktok.com/@prezzitourss/video/${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open on TikTok
        </a>
      </div>
    </article>
  );
}
export function TikTokShowcase() {
  return (
    <section
      className="tiktok-showcase island-container"
      aria-labelledby="tiktok-title"
    >
      <div className="section-heading">
        <div>
          <span className="island-kicker">
            <IconBrandTiktok size={15} /> A LITTLE ISLAND LIFE, IN MOTION
          </span>
          <h2 id="tiktok-title">
            Press play on <em>Jamaica.</em>
          </h2>
          <p>Watch adventures shared by Prezzi Tours.</p>
        </div>
        <a
          className="island-button tiktok-profile-link"
          href="https://www.tiktok.com/@prezzitourss"
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconBrandTiktok size={17} /> Follow @prezzitourss
        </a>
      </div>
      <div className="tiktok-grid">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </section>
  );
}
