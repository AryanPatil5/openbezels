import { useEffect, useState } from "react";
import { getMask, type Device } from "openbezels/core";
import { Corner } from "./Corner";
import { BASE, REPO, devices, everything, frameFor, shortName } from "./site";
import { Tool } from "./Tool";

const CLI = `npx openbezels frame ./screenshots --store all`;
const REACT = `import { DeviceFrame }
  from "openbezels/react";

<DeviceFrame
  device="iphone-17-pro"
  finish="silver"
  src="/shot.png"
  alt="Home screen"
/>`;
const NODE = `import { frame } from "openbezels";

const png = await frame({
  input: "shot.png",
  shadow: true,
});`;

function Code({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="code">
      <pre tabIndex={0} aria-label={label}><code>{code}</code></pre>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          });
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/** Parts rise in once, and are simply there without script or with reduced motion. */
function useReveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...document.querySelectorAll<HTMLElement>("[data-rise]")];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("risen");
            seen.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const p of parts) {
      if (p.getBoundingClientRect().top > innerHeight) {
        p.classList.add("rise");
        seen.observe(p);
      }
    }
    return () => seen.disconnect();
  }, []);
}

const Wordmark = () => (
  <a className="wordmark" href={BASE}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12C2 4 4 2 12 2s10 2 10 10-2 10-10 10S2 20 2 12Z" />
    </svg>
    openbezels
  </a>
);

function Header() {
  return (
    <header className="bar">
      <Wordmark />
      <nav aria-label="Main">
        <a href={`${BASE}#devices`}>Devices</a>
        <a href={`${BASE}#use`}>Use it in code</a>
        <a href={REPO}>GitHub</a>
      </nav>
    </header>
  );
}

function Gallery({ heading, except }: { heading: string; except?: string }) {
  const list = everything.filter((d) => d.id !== except);
  // Four large tiles and one or two double ones make whole rows at every width.
  const large = new Set([0, 9, 14, 19]);
  const doubles = (12 - ((list.length + 12) % 12)) % 12;
  const tile = (d: Device, i: number) => (
    <li key={d.id} className={`tone${i % 3}${large.has(i) ? " large" : i >= list.length - doubles ? " double" : ""}`} data-rise style={{ transitionDelay: `${(i % 4) * 70}ms` }}>
      <a href={`${BASE}${d.id}/`}>
        <img src={`${BASE}generated/${d.id}.webp`} width="480" height="480" loading="lazy" alt={`A tide app framed in ${d.displayName}`} />
        <span>{d.displayName}</span>
      </a>
    </li>
  );
  return (
    <section id="devices" className="gallery">
      <h2 data-rise>{heading}</h2>
      <ul>{list.map(tile)}</ul>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <svg className="closing" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${40 + i * 350} 320V150C${40 + i * 350} 46 ${66 + i * 350} 20 ${170 + i * 350} 20h50c104 0 130 26 130 130v170Z`} />
        ))}
      </svg>
      <div className="foot">
        <Wordmark />
        <p>MIT licensed, by Aryan Patil. Device names are used only to say which device a frame is for.</p>
        <nav aria-label="Footer">
          <a href={REPO}>GitHub</a>
          <a href={`${REPO}/issues`}>Ask for a device</a>
          <a href={`${REPO}/blob/main/LICENSE`}>License</a>
        </nav>
      </div>
    </footer>
  );
}

function Honest() {
  return (
    <section className="honest" id="license">
      <div className="panel">
        <div className="words">
          <h2 data-rise>The corner gives it away</h2>
          <p data-rise>
            A plain rounded rectangle jumps from straight to curved. Real devices ease into the turn. openbezels works that curve out from
            numbers, so every edge runs parallel and nothing is traced.
          </p>
          <h3 data-rise>What these frames are</h3>
          <p data-rise>
            Original renderings, not official artwork. Not affiliated with Apple, Google or Samsung. Apple's App Store Marketing Guidelines
            ask developers to use Apple-provided bezels in marketing materials. Check the current guidelines before using these in App Store
            screenshots, or use the bring-your-own-bezels mode.
          </p>
          <p data-rise>
            No Apple, Google or Samsung artwork is in the project. Each device's spec lists its sources, and flags every measurement its
            maker doesn't publish.
          </p>
        </div>
        <Corner />
      </div>
    </section>
  );
}

function Use() {
  return (
    <section className="use" id="use">
      <div className="intro">
        <h2 data-rise>One line does a folder</h2>
        <p data-rise>It picks each device, frames every screenshot and writes exact App Store and Google Play sizes.</p>
      </div>
      <div className="codes">
        <div data-rise><h3>Command line</h3><Code code={CLI} label="Command line example" /></div>
        <div data-rise><h3>React</h3><Code code={REACT} label="React example" /></div>
        <div data-rise><h3>Node</h3><Code code={NODE} label="Node example" /></div>
      </div>
    </section>
  );
}

function Facts({ device }: { device: Device }) {
  const mask = getMask(device);
  const rows: [string, string][] = [
    ["Screen", `${device.screen.width} × ${device.screen.height} px`],
    ["Frame image", `${mask.frame.width} × ${mask.frame.height} px`],
    ["Screen corners", [...new Set(mask.cornerRadius)].join(", ") + " px"],
    ["Finishes", device.finishes.map((f) => f.label).join(", ")],
    ...(device.sources.length ? ([["Checked", device.checkedAt]] as [string, string][]) : []),
  ];
  return (
    <section className="facts">
      <div className="intro">
        <h2 data-rise>{shortName(device)} in numbers</h2>
        <p data-rise>Use it from the command line, or download the empty frame above as SVG.</p>
        <Code code={`npx openbezels frame shot.png --device ${device.id}`} label="Command for this device" />
      </div>
      <div>
        <dl data-rise>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {device.unverified.length > 0 && (
          <details>
            <summary>{device.unverified.length} measurements aren't confirmed</summary>
            <ul>{device.unverified.map((u) => <li key={u.field}><strong>{u.field}</strong> {u.note}</li>)}</ul>
          </details>
        )}
        {device.sources.length > 0 && (
          <details>
            <summary>Sources</summary>
            <ul>{device.sources.map((s) => <li key={s}><a href={s} rel="nofollow">{s.replace(/^https:\/\/(www\.)?/, "")}</a></li>)}</ul>
          </details>
        )}
      </div>
    </section>
  );
}

export function App({ page }: { page?: string }) {
  useReveal();
  const device = page ? frameFor(page) : undefined;
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="headline">
            <h1>{device ? `Free ${shortName(device)} frame` : "Frame any screenshot"}</h1>
            <p>
              {device
                ? "Drop a screenshot in, or take the empty frame as SVG or PNG. It's drawn in code and MIT licensed."
                : "Drop one in and it snaps into the right iPhone, iPad, Mac or Android frame. Free, open source and drawn entirely in code."}
            </p>
          </div>
          <Tool preset={device?.id ?? "iphone-18-pro"} pinned={Boolean(device)} />
        </section>
        {device ? <Facts device={device} /> : <Use />}
        <Gallery heading={device ? "Every other frame" : `${devices.length} devices, and any other screen`} {...(device && { except: device.id })} />
        <Honest />
      </main>
      <Footer />
    </>
  );
}
