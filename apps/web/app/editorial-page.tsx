import { EditorialImage } from "./editorial-image";
import "./noticias/news.css";

type Story = {
  topic: string;
  source: string;
  title: string;
  link: string;
  image?: string;
  date?: string;
  iso?: string;
};
export function EditorialPage({
  title,
  href,
  topics,
  selected,
  items,
  status,
}: {
  title: string;
  href: string;
  topics: { slug: string; topic: string }[];
  selected?: string;
  items: Story[];
  status?: string;
}) {
  return (
    <div className="news-page">
      <h1>{title}</h1>
      <nav className="news-topics" aria-label={"Filtrar " + title.toLocaleLowerCase("pt-BR") + " por tema"}>
        <a href={href} aria-current={!selected ? "page" : undefined}>
          Todas
        </a>
        {topics.map((t) => (
          <a key={t.slug} href={href + "?tema=" + t.slug} aria-current={selected === t.slug ? "page" : undefined}>
            {t.topic}
          </a>
        ))}
      </nav>
      {status && <p role="status">{status}</p>}
      {items.map((item) => (
        <article className="editorial-row news-story" key={item.link}>
          <EditorialImage src={item.image} topic={item.topic} />
          <div>
            <div className="news-byline">
              <strong>{item.topic}</strong>
              <span>{item.source}</span>
              {item.date && <time dateTime={item.iso}>{item.date}</time>}
            </div>
            <h2>
              <a href={item.link}>{item.title}</a>
            </h2>
          </div>
        </article>
      ))}
    </div>
  );
}
