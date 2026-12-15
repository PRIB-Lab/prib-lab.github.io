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

The homepage uses a conceptual AI-generated cell illustration (horizon.webp), not a microscopy image. discovery.js draws suspended material and a procedural strip whose highlighted arc follows the three explanations. No quantitative or experimental data is encoded. The three stage descriptions remain available without animation. Instrument Serif is distributed with assets/InstrumentSerif-OFL.txt. Earlier coordinate and field assets are not loaded by the current pages.

The homepage explains the mission and the path from an initial pilot to potential reuse of evidence. Keep the validation plan on /partnerships/ prospective. The founding thesis is on /thesis/. The technical walkthrough lives on /science/ and the old #loop fragment redirects to it.

The three questions connect to six research directions via the index map in decisions.js. Update the copy and links together. Preserve distinctions between prototype, proposed research and physical evidence. The two-candidate scenario uses rows 18 and 86 of portfolio.json under the default scoring weights. The visitors choose fictional outcomes which are not persisted. Check both choices, all three result types, and both expert review options when applicable. The platform presents the full synthetic set as ranked keyboard-accessible tiles. Never include private sequences or experimental records in these assets.

The portfolio contains illustrative scores from the prototype on synthetic inputs. Each row has aggregation, scale-up, stability, effort and the critical flag. Keep research sequences and inference logic out of this asset.

Use precise, linked attributions for funding and awards. The graphic sources are [hessian.AI](https://www.hessian.ai/wp-content/uploads/2022/03/hessian-ai-logo-color.png) and [HIGHEST](https://highest-darmstadt.de/wp-content/uploads/2021/12/logo-highest.svg). Keep Anthropic selection in text per program publicity terms. Do not assign operator responsibility to a funding institution. Revisit legal and privacy disclosures when operator identity, address or processing arrangements change.
