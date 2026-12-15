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

The homepage uses [1IGT](https://www.rcsb.org/structure/1IGT), [1TCR](https://www.rcsb.org/structure/1TCR) and [1QYS](https://www.rcsb.org/structure/1QYS) as public reference examples. Each .dat contains nine little-endian signed 16-bit integers per atom, scaled by 32760. The first four are centered, PCA-oriented xyz and radius divided by the bounding radius. The next four describe lighting (directional exposure and ambient contribution) and the last is a color group. The corresponding WebP views provide a static fallback. These are illustrative space-filling representations. Colors do not denote measured properties. The loop graphic in cycle.js is conceptual. Legacy ribbon assets represent public structures 1MBO, 1UBQ and 1AKE.

The portfolio contains illustrative scores from the prototype on synthetic inputs. Each row has aggregation, scale-up, stability, effort and the critical flag. Keep research sequences and inference logic out of this asset.

Use precise, linked attributions for funding and awards. The graphic sources are [hessian.AI](https://www.hessian.ai/wp-content/uploads/2022/03/hessian-ai-logo-color.png) and [HIGHEST](https://highest-darmstadt.de/wp-content/uploads/2021/12/logo-highest.svg). Keep Anthropic selection in text per program publicity terms. Do not assign operator responsibility to a funding institution. Revisit legal and privacy disclosures when operator identity, address or processing arrangements change.
