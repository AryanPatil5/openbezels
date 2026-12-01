import "@fontsource-variable/inter/wght.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import { BASE, everything } from "./site";
import "./styles.css";

const path = location.pathname.slice(BASE.length).replace(/\/+$|\/?index\.html$/g, "");
const page = everything.some((d) => d.id === path) ? path : undefined;
const root = document.getElementById("root")!;
const app = <App {...(page && { page })} />;
if (root.dataset["rendered"]) hydrateRoot(root, app);
else createRoot(root).render(app);
