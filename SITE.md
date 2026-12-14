# PRIB Labs public website

Production uses only the site directory on the prib-labs-v1 branch. The repository root contains a separate legacy site. Update the static pages and their shared assets directly. Keep navigation, project disclosures and footer links synchronized across pages. No client framework, remote fonts, analytics or build step is required.

Run these checks at the repository root with Node 22 or later.

```sh
node scripts/check-site.mjs
node scripts/check-worker.mjs
python3 -m http.server 8788 --directory site
```

Check the homepage on desktop and mobile, keyboard navigation, reduced motion, fallback poster, candidate filters and article links. Update site/release.json for each release. Deploy through the existing Cloudflare Workers Builds integration. Confirm the revision at /release.json and the homepage and subroutes on both hostnames. Revert a bad deployment with a new revert commit on the same branch.

## Visual and data provenance

The original PRIB artwork is served from site/favicon.svg. Inter Latin variable is distributed under the license in site/assets/inter-OFL.txt. The team photo is from the project archive.

The structure assets derive from wwPDB [1MBO](https://www.rcsb.org/structure/1MBO), [1UBQ](https://www.rcsb.org/structure/1UBQ) and [1AKE](https://www.rcsb.org/structure/1AKE). Chain A only. Coordinates are centered on the C-alpha centroid, in hundredths of an angstrom. The ss array uses 0 for other residues, 1 for HELIX and 2 for SHEET records. The ribbon widths, dots, colors and proximity strokes are illustrative. No dynamics or inference is depicted. The conceptual landscape in terrain.js is an analytic illustration.

The portfolio contains only illustrative scores from the prototype on synthetic inputs. Each row has aggregation, scale-up, stability, effort and the critical flag. Keep research metrics, sequences and inference logic out of this asset. The research chart transcribes the fixed-pool study from the AgenticLS 2026 paper, Table 2, using the original measurement budget and uncertainty convention.
