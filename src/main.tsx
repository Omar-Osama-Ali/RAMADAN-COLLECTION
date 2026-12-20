import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "@fontsource-variable/cairo/wght.css";
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "./styles/global.css";
import { routes } from "./routes";

const el = document.getElementById("root")!;
// A data router is used so cards can share an image element with the product page (View Transitions).
const router = createBrowserRouter(routes);
const app = (<StrictMode><RouterProvider router={router} /></StrictMode>);
// 404.html is rendered for an unknown URL, so it is mounted fresh instead of hydrated
if (el.hasChildNodes() && !el.hasAttribute("data-fresh")) hydrateRoot(el, app);
else { el.innerHTML = ""; createRoot(el).render(app); }
