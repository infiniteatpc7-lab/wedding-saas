import { wedding } from "./details";
import { installEntrance } from "./entrance";

export const metadata = {
  title: wedding.names.join(" & ") + " | Wedding invitation",
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/swiper.css" />
        <link rel="stylesheet" href="/style.css" />
        <link rel="preload" as="image" href={"/" + wedding.poster} />
        <script
          dangerouslySetInnerHTML={{
            __html: "(" + installEntrance.toString() + ")()",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
