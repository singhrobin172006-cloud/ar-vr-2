# Bundled model assets

Each source GLB below is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The classroom scales assets for display. Keep the entry links and creator credits with any redistributed copy.

| Local file | Source credit | NIH 3D entry |
| --- | --- | --- |
| `human-heart.glb` | Human Reference Atlas, Heart Male (VH_M_Heart), v1.2; based on Visible Human Male data from the U.S. National Library of Medicine | [3DPX-021000](https://3d.nih.gov/entries/3DPX-021000) |
| `brain_human.glb` | Johnson J, Detailed Human Brain Model | [3DPX-021161](https://3d.nih.gov/entries/21161) |
| `human-lungs.glb` | nevitdilmen, Lung from CT data | [3DPX-002554](https://3d.nih.gov/entries/2554) |
| `human-eye.glb` | Human Reference Atlas, Eye Male Right, v1.2 | [3DPX-020999](https://3d.nih.gov/entries/20999) |
| `human-skeleton.glb` | My Segmenter, Human Skeleton | [3DPX-016838](https://3d.nih.gov/entries/16838) |
| `water-molecule.glb` | ktsimouris, Water molecule | [3DPX-014245](https://3d.nih.gov/entries/14245) |

The lung GLB is stored as `human-lungs.glb.gz` to save disk space. Flask serves those exact, losslessly compressed GLB bytes with the HTTP `Content-Encoding: gzip` header at `/model-assets/human-lungs.glb`; the browser receives the original GLB representation.

The eye source contains separately named meshes such as cornea, iris, lens, retina and optic nerve. The viewer only highlights components when the source mesh actually has a matching name. Brain, lung and skeleton downloads have no reliable named substructure meshes in this build, so those lessons use the structure guide without claiming mesh-level highlighting. Heart highlighting also depends on names found in the downloaded source; the separate aorta overlay is identified as a teaching aid.

An animal-cell entry was found under CC BY-NC-SA terms and was not bundled. A DNA GLB with a verified reusable license was not confirmed. Both topics use original, clearly labeled Three.js schematics instead of those external files.

The November additions use original Three.js teaching geometry in `static/course-*.js`. The heart's inside view and separated anatomy use a distinct schematic component model; they are not extracted anatomical interiors from the NIH asset. Nerves and blood particles are explicitly labelled conceptual overlays, not complete registered vessel or nerve reconstructions.

`static/india-outline.js` contains the India polygon from [Natural Earth 1:110m countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson), used under [Natural Earth's public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/). It is a generalised teaching outline, not an official political-boundary map; small islands are omitted at this resolution. Broad thematic patches and representative transport/mineral markers are original teaching overlays. See [coverage and sources](../../docs/requested-model-coverage.md).
