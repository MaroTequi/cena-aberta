import { NewsList } from "./noticias/news-list";
import { EditorialPage } from "./editorial-page";

const guides = [
  {
    category: "Filmes",
    source: "Omelete",
    title: "Dez filmes para descobrir no Disney+",
    href: "https://www.omelete.com.br/filmes/disney-melhores-filmes-para-ver-agora",
  },
  {
    category: "Séries",
    source: "AdoroCinema",
    title: "Dez minisséries de suspense, drama e ficção científica",
    image: "https://br.web.img3.acsta.net/img/94/6a/946a3dcb306c6d789d94cb70dba8398f.jpg",
    href: "https://www.adorocinema.com/noticias/series/noticia-1000202123/",
  },
  {
    category: "Animes",
    source: "Omelete",
    title: "Animes para explorar na Netflix",
    href: "https://www.omelete.com.br/mangas-animes/melhores-animes-netflix",
  },
  {
    category: "Filmes",
    source: "Omelete",
    title: "Os destaques de 2026 na seleção do Omelete",
    href: "https://www.omelete.com.br/filmes/melhores-filmes-2026",
  },
  {
    category: "Séries",
    source: "AdoroCinema",
    title: "De Chernobyl a A Queda da Casa de Usher: três minisséries para maratonar",
    href: "https://www.adorocinema.com/slideshows/series/slideshow-1000225329/",
  },
  {
    category: "Animes",
    source: "Omelete",
    title: "Doze animes para assistir em casal",
    image:
      "https://cdn.ome.lt/Nrxuih6DoJErD3sCJBnxBf3hip0=/1200x630/smart/filters:format(webp)/extras/conteudos/animes_dia_dos_anamorados.jpg",
    href: "https://www.omelete.com.br/mangas-animes/lista-melhores-animes-assistir-casal-namorados",
  },
  {
    category: "Filmes",
    source: "Omelete",
    title: "Guia de lançamentos de 2026 e onde assistir",
    image:
      "https://cdn.ome.lt/1aCbvWBogRgLO7ll6ivGxn5xyq4=/1200x630/smart/filters:format(webp)/extras/conteudos/DESTAQUE_INTERNO.png",
    href: "https://www.omelete.com.br/filmes/25-melhores-filmes-imperdiveis-para-ver-2026",
  },
  {
    category: "Séries",
    source: "AdoroCinema",
    title: "Três minisséries curtas na Netflix",
    image: "https://br.web.img3.acsta.net/img/11/57/1157574afeb2201a4bb889345f7c8518.jpg",
    href: "https://www.adorocinema.com/noticias/series/noticia-1000216353/",
  },
  {
    category: "Animes",
    source: "Omelete",
    title: "Bleach e outros animes para conhecer no Disney+",
    image:
      "https://cdn.ome.lt/Bi09ImCIWO_Je2GGRYQlL7x5dxk=/1200x630/smart/filters:format(webp)/extras/conteudos/animes_disney.png",
    href: "https://www.omelete.com.br/mangas-animes/10-melhores-animes-assistir-disney-plus",
  },
  {
    category: "Filmes",
    source: "Omelete",
    title: "Filmes para ver no Globoplay",
    image:
      "https://cdn.ome.lt/yUgwvetHW0np3z9EQ2wz5b44HlU=/1200x630/smart/filters:format(webp)/extras/conteudos/melhores-filmes-globoplay-2025.png",
    href: "https://www.omelete.com.br/filmes/globoplay-melhores-filmes-para-ver-agora",
  },
  {
    category: "Filmes",
    source: "AdoroCinema",
    title: "Três filmes da Netflix para o fim de semana",
    href: "https://www.adorocinema.com/noticias/filmes/noticia-1000209136/",
  },
  {
    category: "Séries",
    source: "Omelete",
    title: "Séries curtas para terminar no fim de semana",
    image:
      "https://cdn.ome.lt/ynKLLQAPJuQ8CnH7d6z1vLmF5Iw=/1200x630/smart/filters:format(webp)/extras/conteudos/series-fim-de-semana.jpg",
    href: "https://www.omelete.com.br/series-tv/series-curtas-fim-de-semana",
  },
  {
    category: "Séries",
    source: "AdoroCinema",
    title: "Três séries da Netflix e do Prime Video para maratonar",
    href: "https://www.adorocinema.com/noticias/series/noticia-1000232602/",
  },
  {
    category: "Animes",
    source: "Omelete",
    title: "Dez animes para assistir na Crunchyroll",
    image:
      "https://cdn.ome.lt/o1Jml_ACXAxI52f5Q2zSPTviyRg=/1200x630/smart/filters:format(webp)/extras/conteudos/animes_crunchyroll.png",
    href: "https://www.omelete.com.br/mangas-animes/melhores-animes-crunchyroll",
  },
  {
    category: "Animes",
    source: "Omelete",
    title: "Seis animes para quem gostou de Solo Leveling",
    image:
      "https://cdn.ome.lt/8OlmaNv_91jcHo1khZwHmIc0pYI=/1200x630/smart/filters:format(webp)/extras/conteudos/Captura_de_tela_2025-04-17_093547.png",
    href: "https://www.omelete.com.br/mangas-animes/animes-para-quem-curtiu-solo-leveling",
  },
];

const topics = [
  { slug: "filmes", topic: "Filmes" },
  { slug: "series", topic: "Séries" },
  { slug: "animes", topic: "Animes" },
];
const items = guides.map((g) => ({
  topic: g.category,
  source: g.source,
  title: g.title,
  link: g.href,
  image: g.image,
}));
export function WatchGuides({ standalone = false, tema }: { standalone?: boolean; tema?: string }) {
  if (standalone) {
    const selected = topics.find((t) => t.slug === tema);
    return (
      <EditorialPage
        title="Recomendações"
        href="/recomendacoes"
        topics={topics}
        selected={selected?.slug}
        items={selected ? items.filter((i) => i.topic === selected.topic) : items}
      />
    );
  }
  return (
    <section className="panel landing-news" aria-labelledby="watch-guides-title">
      <h2 id="watch-guides-title">
        <a href="/recomendacoes">Recomendações</a>
      </h2>
      <NewsList kind="recomendações" topics={topics.map((t) => t.topic)} items={items} />
    </section>
  );
}
