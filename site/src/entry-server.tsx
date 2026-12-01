import { renderToString } from "react-dom/server";
import { App } from "./App";
import { everything, frameFor, pageDescription, pageTitle } from "./site";

export const pages = everything.map((d) => d.id);
export const render = (page?: string) => renderToString(<App {...(page && { page })} />);
export const meta = (page?: string) =>
  page
    ? { title: pageTitle(frameFor(page)), description: pageDescription(frameFor(page)) }
    : {
        title: "openbezels: free device frames for screenshots (SVG/PNG, MIT)",
        description:
          "Drop a screenshot and get it framed in a current iPhone, iPad, Mac or Android device, with upload-ready App Store and Google Play sizes. Runs in your browser. Open source.",
      };
