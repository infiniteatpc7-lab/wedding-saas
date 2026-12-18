import "../admin/studio.css";
export const metadata = { title: "Wedding invitations" };
export default function Templates() {
  return (
    <div className="studio">
      <div className="library">
        <h1>Wedding invitations</h1>
        <div className="samples">
          {[
            ["/", "/intro-first.webp", "English"],
            ["/template-2-guj", "/guj/palace-intro.webp", "ગુજરાતી"],
          ].map(([url, image, title]) => (
            <a key={url} href={url}>
              <img src={image} alt="" />
              {title} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
