import { createFileRoute } from "@tanstack/react-router";

import App from "../App";
import "../index.css";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SMASHDOWN - Voxel Demolition" },
      {
        name: "description",
        content:
          "Smash Wen's House to pieces in a first-person voxel demolition sandbox. Sledgehammer, shotgun, rockets, fire and TNT, right in your browser.",
      },
      { property: "og:title", content: "SMASHDOWN - Voxel Demolition" },
      {
        property: "og:description",
        content:
          "Smash Wen's House to pieces in a first-person voxel demolition sandbox. Sledgehammer, shotgun, rockets, fire and TNT, right in your browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <App />;
}
