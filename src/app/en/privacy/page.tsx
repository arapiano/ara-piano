import Link from "next/link";
import LibraryHeader from "@/app/components/LibraryHeader";

export const metadata = {
  title: "Privacy Policy | ARA PIANO",
  metadataBase: new URL("https://www.ara-piano.com"),
  alternates: { canonical: "/en/privacy", languages: { ja: "/privacy", en: "/en/privacy" } },
};

export default function Page() {
  return <main lang="en">
    <LibraryHeader locale="en" alternatePath="/privacy" />
    <article className="privacy-copy">
      <h1>Privacy Policy</h1>
      <p>ARA PIANO Inc. operates this site. You can search and use recommendations without agreeing to analytics.</p>
      <h2>Optional analytics</h2>
      <p>With your consent, Google Analytics 4 uses cookies to help us improve the site. Google receives pseudonymous cookie IDs, device and browser information, page paths, language and actions such as searches, level selections, recommendations shown, and clicks on videos or stores. It processes IP addresses to derive approximate location. We do not send search text or contact form entries to Analytics. Advertising personalization and Google signals are disabled.</p>
      <p>Use Cookie settings below to accept or withdraw at any time. Your choice and analytics cookies are set for up to 180 days. Rejecting stops future collection and clears our GA cookies. It does not erase data already processed. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>.</p>
      <h2>Site functions and external services</h2>
      <p>Finder stores previously shown song IDs for this tab session. Hosting provider Vercel processes requests to deliver and secure the site. YouTube thumbnails and embedded players connect to Google even without analytics. External stores apply their own policies. Contact details and messages go through Formspree to respond to inquiries. These providers may process information outside your country, including the US.</p>
      <p>Learning Path saves your level, genre and practice progress in this browser until you clear site data. With your consent, we measure selections, practice starts, resumes and step completions. We do not send your saved history to Google Analytics.</p>
      <h2>Your choices</h2>
      <p>For questions or requests to access, correct or delete information, contact us through <Link href="/en#contact">Contact</Link>. You may also contact your local data protection authority.</p>
    </article>
  </main>;
}
