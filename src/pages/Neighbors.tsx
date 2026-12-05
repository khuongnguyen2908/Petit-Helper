import { useJson, vals, type Row, type WikiPage, type PageIndexEntry } from '../lib/data';
import { href } from '../lib/router';
import { useResolver } from '../lib/links';
import { useT } from '../lib/lang';
import { NEIGHBOR_SECTION } from '../sections';
import { Img, LinkedList, WikiLink, Loading, ErrorBox, StateBox } from '../components/ui';
import { WikiHtml } from '../components/WikiHtml';
import { NeighborGifts, NeighborKeepsakes } from '../components/QuaTang';
import { daysUntilBirthday } from './Home';

export function Neighbors() {
  const t = useT();
  const { data, error } = useJson<Row[]>('neighbors.json');
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  return (
    <div>
      <div className="page-head">
        <Img file={NEIGHBOR_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Hàng xóm</h1>
          <p className="muted">Những người bạn sống quanh hành tinh của bạn: sinh nhật, sở thích và món quà họ thích.</p>
        </div>
      </div>
      <ul className="neighbor-grid">
        {data.map((n) => {
          const b = n.birthday ? daysUntilBirthday(String(n.birthday)) : null;
          return (
            <li key={n.page_name}>
              <a className="neighbor-card" href={href(NEIGHBOR_SECTION.id, n.page_name)}>
                <div className="neighbor-art"><Img file={n.image} size={256} alt={n.page_name} /></div>
                <div className="neighbor-info">
                  <b>{n.page_name}</b>
                  <span>{t(String(n.role ?? ''))}</span>
                  <span className="muted small">
                    {[n.galaxy && String(n.galaxy), b && `Sinh nhật ${b.day}/${b.month}`].filter(Boolean).join(' · ')}
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NeighborDetail({ name }: { name: string }) {
  const { data, error } = useJson<Row[]>('neighbors.json');
  const { data: index } = useJson<Record<string, PageIndexEntry>>('pages/index.json');
  const slug = index?.[name]?.slug;
  const { data: page } = useJson<WikiPage>(slug ? `pages/${slug}.json` : null);
  const resolver = useResolver();
  const t = useT();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  const n = data.find((x) => x.page_name === name);
  if (!n) return <StateBox>Không tìm thấy hàng xóm “{name}”. <a href={href(NEIGHBOR_SECTION.id)}>Về danh sách</a></StateBox>;
  const b = n.birthday ? daysUntilBirthday(String(n.birthday)) : null;
  const facts: [string, string[] | string, boolean?][] = [
    ['Vai trò', t(String(n.role ?? ''))],
    ['Danh hiệu', t(String(n.subtitle ?? ''))],
    ['Quê', String(n.galaxy ?? '')],
    ['Sinh nhật', b ? `${b.day}/${b.month}${b.days === 0 ? ' — hôm nay!' : ` (còn ${b.days} ngày)`}` : ''],
    ['Danh xưng', t(String(n.pronouns ?? ''))],
    ['Bộ nội thất', vals(n, 'set'), true],
  ];
  return (
    <article className="neighbor-page">
      <a className="back" href={href(NEIGHBOR_SECTION.id)}>← Hàng xóm</a>
      <div className="neighbor-hero">
        <div className="neighbor-hero-art"><Img file={n.image} size={512} alt={n.page_name} /></div>
        <div>
          <h1>{n.page_name}</h1>
          {vals(n, 'about').map((a) => <p key={a} className="quote">{t(a)}</p>)}
          <dl className="facts">
            {facts.map(([label, v, link]) => {
              if (!v || (Array.isArray(v) && !v.length)) return null;
              return (
                <div className="fact" key={label}>
                  <dt>{label}</dt>
                  <dd>{Array.isArray(v) ? (link ? <LinkedList values={v} resolver={resolver} label={t} /> : v.map(t).join(', ')) : v}</dd>
                </div>
              );
            })}
          </dl>
          <WikiLink title={n.page_name} />
        </div>
      </div>
      <NeighborGifts row={n} resolver={resolver} />
      {page && <NeighborKeepsakes name={n.page_name} html={page.html} resolver={resolver} />}
      {page && (
        <section className="panel">
          <h2>Thông tin chi tiết <span className="muted small">(tiếng Anh, từ wiki)</span></h2>
          <WikiHtml html={page.html} resolver={resolver} hideInfobox />
        </section>
      )}
    </article>
  );
}
