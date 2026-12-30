import Link from "next/link";
export const metadata = {
  title: "Page not found · Lohith Annaram",
  description: "This page is unavailable. Browse Lohith Annaram’s project case studies instead.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="wrap chapter page">
      <p className="label">404 / Page missing</p>
      <h1>That page doesn’t exist.</h1>
      <Link className="pill primary" href="/#work">Browse work</Link>
    </section>
  );
}
