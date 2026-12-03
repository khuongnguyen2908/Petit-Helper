import { useResolver } from '../lib/links';
import { TIPS_SECTION } from '../sections';
import { TIP_GROUPS } from '../noi-dung/meo';
import { Img } from '../components/ui';
import { RichText } from '../components/RichText';

export function Tips() {
  const resolver = useResolver();
  return (
    <div className="tips-page">
      <div className="page-head">
        <Img file={TIPS_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Mẹo chơi</h1>
          <p className="muted">Mẹo khởi đầu, mẹo nên biết và hướng dẫn cho người mới. Tên đồ màu tím bấm được để xem chi tiết.</p>
        </div>
      </div>
      {TIP_GROUPS.map((g) => (
        <section key={g.title} className="panel">
          <h2>{g.title}</h2>
          {g.blurb && <p className="muted group-blurb">{g.blurb}</p>}
          <ol className="tip-list">
            {g.tips.map((t) => (
              <li key={t.title} className="tip">
                <h3>{t.title}</h3>
                <RichText text={t.text} resolver={resolver} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
