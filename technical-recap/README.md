# Protein Stability & Perturbation-Aware Learning

**PRIB | Technical Recap 001 | December 2026**

![Status: research validation](https://img.shields.io/badge/status-research%20validation-blue)
![Experiment: August 2026](https://img.shields.io/badge/experiment-August%202026-lightgrey)

> **TL;DR:** In August 2026, PRIB obtained Spearman rank correlations of **0.887** for absolute folding stability and **0.828** for pairwise stability differences in an internal held-out evaluation using experimentally measured protein stability data. These results motivate our research into reliability-aware protein design; they are not a claim of state-of-the-art performance on an independent benchmark.

## 1. Research question

Can a protein language model learn not only the stability of a sequence, but also how stability changes across sequence space?

PRIB investigates this question to support more controllable protein engineering. Rather than treating stability solely as a downstream screening score, we explore its use as a signal for prioritizing and optimizing candidates before experimental investment.

## 2. Data and experimental context

The experiment uses the expanded **MGnify Stability** dataset [1], building on the large-scale experimental folding-stability measurements of Tsuboyama et al. [2]. The underlying measurements originate from high-throughput cDNA-display proteolysis experiments, rather than synthetic structure-confidence labels.

- Dataset: [MGnify Stability — Zenodo, versioned record](https://doi.org/10.5281/zenodo.19411306)
- Experimental foundation: [Tsuboyama et al., Nature (2023)](https://doi.org/10.1038/s41586-023-06328-6)
- Backbone: [ESM-2, 3B parameter class](https://huggingface.co/facebook/esm2_t36_3B_UR50D) [3]
- Approach: parameter-efficient adaptation to experimental stability labels and pairwise property relationships.
- Compute: WestAI / RWTH Aachen HPC infrastructure.
- Evaluation: 30,000 individual records and 30,000 pairwise examples under the implemented validation protocol.

## 3. Results

| Evaluation target | Spearman ρ | Pearson r | Evaluation examples |
| --- | ---: | ---: | ---: |
| Absolute folding stability (ΔG) | **0.887479** | 0.859749 | 30,000 |
| Pairwise stability difference | **0.827552** | 0.823723 | 30,000 |

Additional diagnostics from the same internal experiment:

| Diagnostic | Result |
| --- | ---: |
| Learned directional signal vs. signed stability difference (Spearman ρ) | 0.828006 |
| Directional sign agreement | 82.53% |
| Embedding displacement vs. absolute stability difference (Spearman ρ) | 0.513565 |

The directional signal is stronger than the displacement-magnitude correlation. This distinction matters: learning a useful ordering or direction does not yet establish a quantitatively calibrated geometry of protein stability.

Spearman ρ measures agreement between ranks, not percentage accuracy or experimental success probability. The sample counts refer to evaluation examples, not independent protein families.

## 4. Context from the literature

Published results provide useful context, but their prediction targets and evaluation protocols differ.

| Study / model | Prediction target | Evaluation context | Spearman ρ |
| --- | --- | --- | ---: |
| Cho et al. (2026) [1] | Absolute folding stability | MGnify Stability, published small-domain evaluation | 0.88 |
| PRIB (August 2026) | Absolute folding stability | Internal held-out records | 0.887 |
| Dieckhaus et al. / ThermoMPNN (2024) [4] | Mutation-induced ΔΔG | Megascale test set | 0.725 |
| Dieckhaus et al. / ThermoMPNN (2024) [4] | Mutation-induced ΔΔG | FireProt homologue-free test set | 0.657 |
| PRIB (August 2026) | Pairwise stability difference | Internal held-out pairs | 0.828 |

**This table is contextual, not a leaderboard.** Absolute folding stability and mutation-induced stability changes are different prediction tasks. Even within a task, sequence redundancy, experimental conditions, family separation and pair construction can substantially affect the reported correlation. The 2026 MGnify study already demonstrates that absolute-stability correlations near 0.88 are achievable in this data regime.

## 5. Evaluation boundaries

The preprocessing workflow used source-provided split information; protein-family separation has not yet been independently audited for this experiment. Pairwise evaluation includes property-based pair construction, so the pairwise result must not be interpreted as a benchmark restricted to verified wild-type/single-mutant pairs.

Accordingly, this recap does not establish:

- generalization to entirely unseen protein families;
- superiority over ThermoMPNN, SaProtΔG, ESM3ΔG or other published predictors;
- validated prediction of industrial developability, aggregation or manufacturing outcomes;
- a measured reduction in wet-lab failure rates.

The numbers are drawn from PRIB's retained internal experiment record. This page is a public technical summary, not an independently reproduced benchmark or a release of training code, weights or evaluation predictions.

## 6. Next validation milestones

- Audit sequence and protein-family overlap across training and evaluation partitions.
- Evaluate on a fixed, homology-controlled benchmark using matched prediction targets and report pooled and per-protein metrics.
- Test verified wild-type–mutant pairs and independent experimental datasets with explicit overlap checks.
- Assess uncertainty calibration and candidate-selection enrichment.
- Prospectively evaluate whether reliability-aware selection improves experimental outcomes relative to an appropriate baseline.

Our longer-term objective is to translate property-aware learning into generative protein design that is more experimentally reliable and relevant to sustainable biotechnology.

## References

1. Cho, Y. et al. *Accurate protein stability prediction for small domains using mega-scale experiments.* bioRxiv (2026, preprint). [DOI](https://doi.org/10.64898/2026.05.19.726285) · [Data](https://doi.org/10.5281/zenodo.19411306). See the abstract and absolute-stability evaluation.
2. Tsuboyama, K. et al. *Mega-scale experimental analysis of protein folding stability in biology and design.* Nature (2023). [DOI](https://doi.org/10.1038/s41586-023-06328-6). Experimental measurement methodology and dataset foundation.
3. Lin, Z. et al. *Evolutionary-scale prediction of atomic-level protein structure with a language model.* Science (2023). [DOI](https://doi.org/10.1126/science.ade2574). ESM-2 foundation model.
4. Dieckhaus, H. et al. *Transfer learning to leverage larger datasets for improved prediction of protein stability changes.* PNAS (2024). [DOI](https://doi.org/10.1073/pnas.2314853121). Megascale and FireProt HF evaluation results.

---

**Acknowledgements.** We acknowledge the original dataset and model authors and the WestAI/RWTH Aachen computing infrastructure supporting this experiment.

[PRIB](https://prib-lab.github.io/) · Research and technical communication
