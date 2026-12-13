# Arena Studies

A public design review for a top-down PvP game. The ten concepts each have a desktop and a mobile mockup, for 20 images in total. These are stills, not captures of a working game. No multiplayer service, sign-in or gameplay is included.

## Browse

- Pick a thumbnail or open **All concepts** to jump to a design.
- Select **Desktop** or **Mobile** to see how the same design adapts to a different screen. The choice carries over as you browse.
- Open the image to enlarge it. Select **Zoom in** to inspect details, scroll or swipe to pan, and press **Esc** to close.
- Use **←** and **→** for previous and next, or **D** and **M** to switch device. Share a particular view by copying its URL, for example `#03/mobile`.
- Open **Game rules** for the common design brief. The themes, artwork and interfaces are alternatives, not a final selection.

## Run locally

Download and extract the complete ZIP, keeping the folder structure intact, then open `index.html`. The packaged page contains an offline copy of the metadata. Alternatively, run `python3 -m http.server 8000` from the repository root and visit <http://localhost:8000/>.

## Update the gallery

Edit `a.json` (01–05) or `b.json` (06–10) and place the corresponding images under `assets/`. Keep file references relative to the project root. Run `node embed.mjs` to check the image paths and refresh the offline copy in `index.html`. Commit that file along with the changed manifests and images. GitHub Pages serves the files directly from the repository root; no dependencies or build service are required.
