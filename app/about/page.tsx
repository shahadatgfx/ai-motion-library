import Link from "next/link";

export const metadata = { title: "About — AI Motion Library" };

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mt-10 text-xl font-semibold tracking-tight">{children}</h2>;
const Code = ({ children }: { children: React.ReactNode }) => <code className="rounded bg-bg2 px-1.5 py-0.5 font-mono text-[13px] text-accent">{children}</code>;

export default function About() {
  return (
    <article className="mx-auto max-w-3xl px-4 pt-12 text-[15px] leading-relaxed text-fg/85 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-fg">About the AI Motion Library</h1>
      <p className="mt-4">
        A visual reference for AI video creators. Each of the 100 codes has a preview built to show that specific motion. That way you can see the difference between
        <Code>/orbitshot</Code>, <Code>/dollyzoom</Code>, <Code>/craneup</Code>, <Code>/pushin</Code> and <Code>/trackingshot</Code> before you spend credits generating.
      </p>

      <H>How the previews work</H>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li><strong className="text-fg">3D Simulation:</strong> real-time Three.js scenes with real camera moves. The architectural scene (building, road, lake, trees, sky, clouds, sun and building lights) covers the camera moves and environment codes. The product studio covers product motion.</li>
        <li><strong className="text-fg">2D Demonstration:</strong> procedural canvas animations for effects, typography, food, sci-fi and transformations. Portrait codes use a <em>stylized</em> character and are labelled that way.</li>
        <li><strong className="text-fg">AI-Generated Example:</strong> a real video you’ve added, either uploaded in your browser or published with the site.</li>
      </ul>
      <p className="mt-3">Only visible previews animate. At most eight WebGL scenes run at once, and previews pause when they scroll out of view. If your system asks for reduced motion, previews start paused.</p>

      <H>Uploading your own previews</H>
      <p className="mt-3">
        Open any code and use <em>Upload MP4 / WebM</em> or paste a video URL. To add many at once, use the <Link href="/previews" className="text-accent hover:underline">Preview Manager</Link> and drop files named after their code.
      </p>
      <p className="mt-3 rounded-xl border border-line bg-bg2 p-4 text-sm">
        <strong className="text-fg">Important:</strong> browser uploads are saved in this browser’s IndexedDB. They are <em>not</em> sent to a server and other visitors can’t see them. Clearing site data removes them.
      </p>

      <H>Publishing permanent previews</H>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>Name each video after its code, like <Code>orbitshot.mp4</Code>, <Code>dollyzoom.mp4</Code>, <Code>daytonight.mp4</Code> or <Code>forestbreeze.webm</Code>.</li>
        <li>Put the files in <Code>public/previews/</Code> in the project.</li>
        <li>Run <Code>npm run previews:manifest</Code> to regenerate <Code>public/previews/manifest.json</Code>. This also runs automatically before every build.</li>
        <li>Deploy, for example by pushing to a repo connected to Vercel. Every visitor now sees those videos labelled as AI-Generated Example.</li>
      </ol>
      <p className="mt-3">
        For large libraries, host the files on object storage or a CDN (Vercel Blob, Cloudflare R2, S3). Then add entries to the manifest with a full URL in <Code>file</Code>, or extend <Code>lib/manifest.ts</Code>. Keep clips short (5–8 s), H.264 MP4 or VP9 WebM, about 720p and under roughly 3 MB each.
      </p>

      <H>Using the codes with AI tools</H>
      <p className="mt-3">
        Slash codes are this library’s shorthand, not built-in commands in Google Flow, Kling, Higgsfield or Seedance. Use the <Link href="/prompt-builder" className="text-accent hover:underline">Prompt Builder</Link> to turn them into an expanded prompt formatted for each platform.
      </p>
    </article>
  );
}
