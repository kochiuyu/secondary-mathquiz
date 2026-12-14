import {inequalitySolutionDiagram} from '../renderers/inequality-answer.mjs';
import {markingGuide} from '../renderers/review.mjs';
import {escape,math,diagram,optionLabel,optionContent} from '../renderers/math.mjs';
export const paperCSS=`
.paper-page .paper-question .as-figure.iv-figure{max-width:350px;margin:14px auto}
.paper-page .paper-question .iv-figure~.paper-work{height:40px}
.as-figure{margin:12px auto;width:100%;max-width:356px;break-inside:avoid}
.as-figure svg,.paper-question .as-figure svg{display:block;width:100%;height:auto;margin:auto}
.as-figure svg text{font:16px 'Segoe UI','Microsoft JhengHei',sans-serif;text-anchor:middle;fill:#153d52;stroke:none}
.as-figure svg text.as-tag{font-weight:700;fill:#105951}
.as-activity select{display:block;margin:10px 0;min-width:6rem;max-width:100%}
.as-explore{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));align-items:center;gap:16px}
.as-value{color:#105951;font-size:1.05em;line-height:1.5;font-weight:650;font-variant-numeric:tabular-nums}
.paper-page .paper-question .as-figure{margin:2px auto 4px;max-width:264px}
.paper-page .paper-question .as-figure svg{height:auto;width:100%;margin:auto}
.paper-page[data-as] .paper-question{margin:0;padding:10px 0}
.paper-page[data-as] .paper-header{margin-bottom:6px}
.paper-page[data-as] .paper-question+.paper-question{border-top:1px solid #638085}
.paper-page[data-as] .paper-question h2{font-size:15px;line-height:1.38;margin-bottom:4px}
.paper-page[data-as] .as-side{display:grid;grid-template-columns:266px 1fr;gap:14px;align-items:center}
.paper-page[data-as] .as-side .paper-reading-choices{margin:0 0 0 5px;font-size:14px;line-height:1.4}
.paper-page[data-as] .paper-answer{margin:6px 0;font-size:14px}
.paper-page[data-as] .solution{font-size:14px;line-height:1.35;margin:6px 0;padding:5px 10px}
.paper-page[data-as] .solution p{margin:4px 0}
.paper-page[data-as] .paper-work{height:24px}
.paper-page[data-as] .se-draw{display:flow-root}
.paper-page[data-as] .se-draw>.se-figure{float:left;width:340px;max-width:340px;margin:0 12px 0 0}
.paper-page[data-as] .se-draw>.paper-work{margin-left:352px;height:34px}
.paper-page[data-as] .se-draw>.paper-answer{margin-left:352px}
.paper-page[data-as] .se-estimate .paper-work{height:16px}
.gm-material{margin:14px 0;font-size:1rem;line-height:1.4}
.gm-table{max-width:32rem;margin:0 0 1rem}
.gm-table th,.gm-table td{padding:.44em .5em;overflow-wrap:anywhere}
.gm-table tbody th{font-weight:500}.gm-table th:not(:first-child){text-align:center}
.gm-polygon{margin:0 auto;max-width:22rem;width:100%;break-inside:avoid}
.gm-polygon svg,.paper-question .gm-polygon svg{display:block;width:100%;max-width:340px;height:auto;margin:0 auto}
.gm-polygon text{font:14px 'Segoe UI','Microsoft JhengHei',sans-serif;fill:#193c46;text-anchor:middle}
.gm-grid path{stroke:#c3d2d4;stroke-width:1;fill:none}
.gm-polygon figcaption{font-size:.9em;font-weight:600;text-align:center}
.gm-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;align-items:start}
.gm-activity select{display:block;margin:.6rem 0;min-width:6rem;max-width:100%}
.gm-result{font-weight:650;color:#10534c;font-variant-numeric:tabular-nums}
.gm-strip,.gm-scale{display:flex;align-items:center;gap:4px;max-width:26rem}
.gm-strip span{flex:1;text-align:center;background:#e0f2ed;border:1px solid #6c9b93;padding:6px 0;border-radius:5px;font-size:.9em}
.gm-scale{gap:12px}.gm-scale div{flex:1;height:3px;background:#48697b;position:relative}
.gm-scale i{position:absolute;top:50%;width:14px;height:14px;border-radius:50%;background:#a44016;transform:translate(-50%,-50%)}
.paper-question .gm-material{font-size:14px}.paper-question .gm-table th,.paper-question .gm-table td{padding:5px 7px}
.paper-question .gm-pair{grid-template-columns:1fr 1.15fr}
@media screen and (max-width:550px){.gm-material{font-size:.88rem}.gm-table th,.gm-table td{padding:.35em .25em}.gm-table th:first-child{min-width:5.6em}}
.paper-page[data-gm] .paper-question{margin:0;padding:9px 0}
.paper-page[data-gm] .paper-header{margin-bottom:5px}
.paper-page[data-gm] .paper-question+.paper-question{border-top:1px solid #638085}
.paper-page[data-gm] .paper-question h2{font-size:15px;line-height:1.38;margin-bottom:6px}
.paper-page[data-gm] .gm-material,.paper-page[data-gm] .paper-reading-choices{margin:0 0 5px}
.paper-page[data-gm] .gm-table{margin:0;width:100%;max-width:100%;font-size:14px;line-height:1.28}
.paper-page[data-gm] .gm-table th,.paper-page[data-gm] .gm-table td{padding:4px 6px}
.paper-page[data-gm] .gm-table caption{padding:2px 0 4px;font-size:13px}
.paper-page[data-gm] .gm-side,.paper-page[data-gm] .gm-compare{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.paper-page[data-gm] .gm-side .paper-reading-choices{align-self:center;margin-left:5px;line-height:1.36;font-size:14px}
.paper-page[data-gm] .gm-compare{grid-template-columns:1.3fr 1fr}
.paper-page[data-gm] .gm-compare .gm-table{font-size:13px}
.paper-page[data-gm] .gm-compare .gm-table th,.paper-page[data-gm] .gm-compare .gm-table td{padding:4px}
.paper-page[data-gm] .gm-compact{display:grid;grid-template-columns:1fr 1fr;column-gap:1.2rem;font-size:14px;line-height:1.3}
.paper-page[data-gm] .gm-polygon svg{max-width:256px}
.paper-page[data-gm] .gm-polygon figcaption{font-size:12px;text-align:center}
.paper-page[data-gm] .paper-answer{margin:6px 0;font-size:14px}
.paper-page[data-gm] .solution{line-height:1.35;padding:4px 10px;font-size:14px;margin:8px 0}
.paper-page[data-gm] .solution p{margin:4px 0}
.paper-page[data-gm] .paper-work{height:24px}
.py-figure{margin:.75rem 0;break-inside:avoid}.py-figure svg,.paper-question .py-figure svg{display:block;width:100%;max-width:430px;height:auto;max-height:240px;margin:0 auto}.py-figure text{font:600 15px 'Segoe UI','Microsoft JhengHei',sans-serif}.py-figure figcaption{font-size:.9em;line-height:1.45;text-align:center;margin-top:.35rem}.py-record{width:100%;max-width:30rem;border-collapse:collapse;margin:1rem auto;font-variant-numeric:tabular-nums}.py-record caption{font-weight:600;padding-bottom:.5em}.py-record th,.py-record td{border:1px solid #9cadaa;padding:.45em .35em;text-align:center}.py-record th{background:#eef5f3}.py-activity select{display:block;margin-top:.5rem;min-width:6rem;max-width:100%}.py-result{font-weight:650;color:#124f47;font-size:1.1em}.paper-question .py-figure svg{height:222px}.paper-question .py-record{max-width:100%}
.cg-diagram{margin:.75rem 0;break-inside:avoid}.cg-diagram svg,.paper-question .cg-diagram svg{display:block;width:100%;max-width:350px;height:148px;margin:0 auto}.cg-diagram figcaption{font-size:.88em;line-height:1.35}.cg-workspace svg,.paper-question .cg-workspace svg{width:100%;max-width:100%;height:76mm;background:white;border:1px solid #acbcb9}.cg-workspace figcaption{margin-top:.3em}#cg-overlay{width:min(100%,22em)}
.solid-figure,.solid-view{margin:.6em 0}
.solid-figure svg,.paper-question .solid-figure svg{display:block;width:100%;max-width:235px;height:160px;margin:0 auto}
.solid-figure figcaption,.solid-view figcaption{font-size:.88em;line-height:1.35}
.solid-edge,.solid-top,.solid-cube-edge{stroke:#29434b;stroke-width:1.8;stroke-linejoin:round}
.solid-edge:not([fill]),.solid-hidden,.solid-axis,.solid-mark{fill:none}
.solid-top{fill:#edf4f4}.solid-cube-edge{stroke-width:1.2}
.solid-hidden,.solid-axis{stroke:#536976;stroke-width:1.4;stroke-dasharray:4 3}.solid-axis{stroke:#17675c}
.solid-mark,.solid-section{stroke:#145d52;stroke-width:2}.solid-section{fill:#81cbb6;fill-opacity:.58;stroke-linejoin:round}
.solid-views,.solid-pair,.solid-towers{display:flex;align-items:flex-end;flex-wrap:wrap;gap:12px 22px}
.solid-pair>div{flex:1 1 150px}.solid-towers{align-items:center}.solid-towers>.solid-figure{max-width:185px}
.solid-view svg,.paper-question .solid-view svg{display:block;width:auto;height:84px;max-width:100%;margin:0 0 6px}
.solid-plan{border-collapse:collapse;margin:.8em 0;max-width:100%;font-variant-numeric:tabular-nums}
.solid-towers .solid-plan{min-width:min(100%,13rem)}
.solid-plan caption{text-align:left;font-weight:600}.solid-plan th,.solid-plan td{padding:.25em .45em;border:1px solid #9baead;text-align:center}
.solid-plan th[scope=row]{text-align:left}.solid-plan th{line-height:1.25}
@media(max-width:500px){.solid-plan{font-size:.84em}.solid-plan th,.solid-plan td{padding:.22em}.solid-views{gap:8px}}
.eq-rectangle{margin:.6rem 0;max-width:30rem}.eq-rectangle svg,.paper-question .eq-rectangle svg{width:100%;max-width:350px;height:auto;display:block;margin:0}.eq-rectangle text{font:15px 'Segoe UI','Microsoft JhengHei',sans-serif;fill:currentColor}.eq-rectangle figcaption{font-size:.9em}
.paper-reading-choices{margin:.5em 0 .75em;padding-inline-start:1.75em}.paper-reading-choices li{padding-inline-start:.2em;margin:.15em 0}
.rp-plan{display:block;width:100%;max-width:27rem;height:auto;margin:.4rem 0}:is(.pc-worktable,.rp-worktable){border-collapse:collapse;width:100%;max-width:30rem;margin:.75rem 0;font-variant-numeric:tabular-nums}:is(.pc-worktable,.rp-worktable) caption{text-align:left;font-weight:650;padding-bottom:.3em}:is(.pc-worktable,.rp-worktable) th,:is(.pc-worktable,.rp-worktable) td{padding:.35em .45em;text-align:left;border-bottom:1px solid #aebfbd}:is(.pc-worktable,.rp-worktable) thead{border-bottom:2px solid #45635f}:is(.pc-worktable,.rp-worktable) td:last-child,:is(.pc-worktable,.rp-worktable) th:last-child{text-align:right}.paper-question :is(.pc-worktable,.rp-worktable){font-size:13px}
.ap-receipt{margin:12px 0;width:100%;max-width:30rem;border-collapse:collapse;font-variant-numeric:tabular-nums}.ap-receipt caption{text-align:left;font-weight:650;margin-bottom:.35em}.ap-receipt th,.ap-receipt td{padding:.25em .4em;text-align:right;border-bottom:1px solid #bac8c7}.ap-receipt th:first-child{text-align:left}.ap-receipt tfoot{border-top:2px solid #40545d}.paper-question .ap-receipt{font-size:13px}
.bc-ladder{border-collapse:collapse;margin:12px 0;max-width:100%;width:26rem;table-layout:fixed;font-variant-numeric:tabular-nums}.bc-ladder caption{text-align:left;font-weight:650;padding-bottom:.35em}.bc-ladder th,.bc-ladder td{padding:5px 4px;text-align:center;overflow-wrap:anywhere}.bc-ladder thead{border-bottom:1px solid #40545d}.bc-ladder tbody th{border-right:2px solid #40545d}.bc-ladder tbody tr+tr{border-top:1px solid #aebfc1}.paper-question .bc-ladder{font-size:13px;width:24rem}.paper-question .bc-ladder th,.paper-question .bc-ladder td{padding:3px 4px}
.iq-board{border-collapse:collapse;width:auto;max-width:100%;margin:8px 0 12px;text-align:center}.iq-board caption{text-align:left;font-weight:650;margin-bottom:4px}.iq-board th{padding:2px 4px;font-weight:600;font-size:.9em}.iq-board td{width:2em;height:2em;border:1px solid #8a989c;text-align:center}.iq-board .iq-cell-table{background:#dbe7e5;border:2px solid #344f54;font-weight:700}.iq-board .iq-cell-position{border:2px dashed #344f54;font-weight:700}.iq-wall svg text{font:13px sans-serif;fill:#173349}
.iq-grids{display:flex;align-items:flex-start;flex-wrap:wrap;gap:12px 22px;margin:8px 0}.iq-grid{max-width:100%;margin:4px 0}.iq-grid svg,.paper-question .iq-grid svg{display:block;max-width:100%;height:auto;margin:0}.iq-grid figcaption{font-size:.86em}.iq-table{width:100%;table-layout:auto}.iq-table th,.iq-table td{overflow-wrap:anywhere}.iq-material>p{margin:8px 0}.iq-explorer select{margin:.4rem 0;max-width:100%}.iq-explorer #iq-result{margin:.6rem 0 1rem}.paper-question .iq-material{font-size:13px}.paper-question .iq-table{max-width:30rem}
.pd-material,.pd-figure{margin:12px 0}.pd-figure figcaption,.pd-stems caption{font-weight:650;text-align:left}.pd-figure .pd-plot{display:block;width:100%;max-width:420px;height:auto;margin:4px auto}.pd-figure .pd-plot text{font:14px 'Segoe UI','Microsoft JhengHei',sans-serif;fill:#243e4a;stroke:none}.pd-note{margin:3px 0;font-size:.92em}.pd-alternative{margin:6px 0}.pd-alternative summary{cursor:pointer;color:#295d58}.pd-alternative .pd-table{margin-top:6px}.pd-stems{border-collapse:collapse;min-width:min(240px,100%);margin:6px 0;font-variant-numeric:tabular-nums}.pd-stems td,.pd-stems th{padding:3px 10px;text-align:left;height:1.65em}.pd-stems tr>*:first-child{border-right:2px solid #355665;text-align:right}.pd-stems thead{border-bottom:1px solid #8da5a8}.pd-stems tbody th{font-weight:500}.pd-explorer select{display:block;margin:6px 0 10px}.paper-question .pd-material{font-size:13px;line-height:1.35}.paper-question .pd-figure .pd-plot{max-width:335px;height:auto}.paper-question .pd-figure .pd-plot[data-chart="blank"]{max-width:420px}.paper-question .pd-alternative{display:none}.paper-question .pd-table td,.paper-question .pd-table th{padding:3px 8px}.paper-question .pd-figure{break-inside:avoid}
.me-material,.me-ruler,.me-rectangle,.me-stack{margin:10px 0}.me-material figure{break-inside:avoid}.me-material figcaption,.me-ruler figcaption{font-weight:600}.me-ruler svg,.me-rectangle svg,.me-stack svg{display:block;width:100%;max-width:320px;height:auto;margin:4px auto}.me-ruler svg path,.me-rectangle svg path,.me-stack svg path{stroke:#334d56;stroke-width:1.6;fill:none}.me-ruler svg text,.me-rectangle svg text,.me-stack svg text{fill:#193c46;font:14px 'Segoe UI','Microsoft JhengHei',sans-serif}.me-ruler svg .me-pointer,.me-ruler svg .me-filled{fill:#12675e;stroke:#12675e}.me-ruler svg .me-interval{stroke:#12675e;stroke-width:3}.me-ruler svg .me-open{fill:white;stroke:#12675e;stroke-width:2}.me-rectangle svg rect,.me-stack svg rect{fill:#e7f4ee;stroke:#335b55;stroke-width:1.6}.me-stack svg .me-layers{stroke:#78a399;stroke-width:0.7}.me-limits,.me-rectangle p{margin:3px 0}.me-material svg .me-side-label,.me-explorer svg .me-side-label{text-anchor:start}.me-explorer label{display:block;margin-bottom:5px}.me-table{width:100%;max-width:420px}.me-table td,.me-table th{overflow-wrap:anywhere}
.ct-records .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ct-material,.ct-records{margin:10px 0}.ct-records figcaption{font-weight:600;margin-bottom:4px}.ct-middle,.ct-missing{background:#e4f1ee;color:#134c45}.ct-table small{font-weight:500}.ct-compare td,.ct-compare th{font-variant-numeric:tabular-nums}.ct-explorer select{display:block;margin:8px 0 14px}.paper-question .ct-material{font-size:13px;line-height:1.35}.paper-question .ct-table td,.paper-question .ct-table th{padding:4px 8px}
.od-material{margin:12px 0}.od-raw p,.od-quantity{margin:0 0 6px}.od-values{display:flex;flex-wrap:wrap;gap:4px;list-style:none;padding:0;margin:6px 0 14px}.od-values li{border:1px solid #c9d8d6;border-radius:4px;padding:2px 7px;font-variant-numeric:tabular-nums}.od-table{border-collapse:collapse;width:100%;max-width:30rem;margin:0 0 12px;font-variant-numeric:tabular-nums}.od-table caption{text-align:left;font-weight:700;padding:4px 0}.od-table th,.od-table td{text-align:left;border:1px solid #b5c6c6;padding:5px 9px}.od-table thead,.od-table tfoot{background:#edf4f2}.od-table tbody th{font-weight:500}.od-table td{text-align:center}.od-table-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));align-items:start;gap:12px}.od-proposal ol{margin:4px 0 10px;padding-left:1.6em}.od-blank{color:#627677}.paper-question .od-material{font-size:13px;line-height:1.35}.paper-question .od-table th,.paper-question .od-table td{padding:4px 8px}.paper-question .od-values li{padding:2px 5px}.paper-question .od-table-pair{grid-template-columns:1fr 1fr}
.coordinate-figure{margin:12px 0}.coordinate-figure svg{display:block;width:100%;height:auto;max-width:320px;margin:0 auto}.coordinate-figure figcaption{font-size:0.88rem;line-height:1.45;margin-top:6px}.paper-question .coordinate-figure svg{width:278px;max-width:100%;height:263px}.paper-question .coordinate-figure figcaption{font-size:12px}
.polygon-figure{margin:10px 0} .polygon-figure svg,.paper-question .polygon-figure svg{display:block;width:100%;max-width:310px;height:138px;margin:0 auto}.polygon-figure figcaption{font-size:12px;line-height:1.4}.polygon-drawing-space{box-sizing:border-box;height:72mm;padding:7px;border:1px solid #aab8bb;margin:10px 0;font-size:12px}
.inequality-sketch-space{height:100px;border:1px solid #bdceca;padding:7px;font-size:11px;margin:8px 0}.inequality-solution{margin:8px 0}.inequality-solution figcaption{font-size:11px}.inequality-option{display:block;width:100%;max-width:440px}.paper-question .inequality-line{width:100%;height:65px;margin:0}.inequality-line text{font-size:16px}.inequality-graph-description{display:block;font-size:11px;line-height:1.3}.paper-graph-option{margin:8px 0}.paper-graph-option>strong{float:left;margin-right:6px}.paper-graph-option>.inequality-option{margin-left:20px;width:calc(100% - 20px)}.construction-figure{margin:8px 0}.construction-figure svg{width:100%;height:120px!important}.construction-figure[data-phase="worked"] svg{height:150px!important}.construction-figure figcaption{font-size:11px;line-height:1.4}.construction-line{stroke:#176d65;stroke-width:2;fill:none}.construction-space{height:150px;border:1px solid #bdceca;margin:10px 0;padding:7px;font-size:11px}.rational-figure{margin:8px 0}.rational-figure svg{width:100%;height:115px!important}.rational-figure figcaption{font-size:11px;line-height:1.4}.basic-figure{margin:12px 0}.basic-cards{display:flex;flex-wrap:wrap;gap:8px}.basic-cards>span{border:1px solid #bdceca;border-radius:8px;padding:10px 14px;font-size:18px;max-width:100%;overflow-wrap:anywhere}.basic-figure figcaption{font-size:12px;margin-top:6px}.basic-lesson-tree svg{display:block;width:100%;max-height:210px}
body{font:15px/1.5 'Segoe UI','Microsoft JhengHei',sans-serif;color:#172b3d;background:#edf1f3;margin:0}*{box-sizing:border-box}.paper-page{background:#fff;width:210mm;min-height:297mm;padding:14mm 16mm 16mm;margin:18px auto;position:relative;page-break-after:always;break-after:page}.paper-page:last-child{page-break-after:auto;break-after:auto}.paper-header{border-bottom:2px solid #18374b;padding-bottom:8px;margin-bottom:15px}.paper-header h1{font-size:23px;margin:0 0 5px}.paper-header p{margin:4px 0;font-size:12px}.paper-meta{display:flex;justify-content:space-between;gap:20px}.paper-question{break-inside:avoid;page-break-inside:avoid;margin:18px 0 28px}.paper-question header{display:flex;justify-content:space-between;gap:15px}.paper-question h2{font-size:15px;font-weight:500;margin:0 0 10px}.paper-question math{font-size:23px;display:block;margin:10px 0}.paper-question svg{display:block;max-width:100%;height:80px;margin:5px auto}.ink{stroke:#173349;stroke-width:2;fill:none}svg text{font:15px 'Segoe UI',sans-serif;text-anchor:middle;fill:#173349}.paper-work{border-bottom:1px solid #c3cbd0;height:24px}.paper-answer{margin-top:8px}.paper-footer{position:absolute;bottom:8mm;left:16mm;right:16mm;font-size:11px;display:flex;justify-content:space-between}.solution{font-size:14px;padding:7px 12px;border-left:3px solid #176d65}.signed-line-figure{margin:8px 0}.signed-line-figure svg{height:130px!important;max-width:100%;width:100%}.signed-line-figure figcaption{font-size:11px;line-height:1.4;color:#334b5a}.signed-numberline text{font-size:18px;stroke:none}.expression-figure{margin:8px 0}.expression-figure svg{height:120px!important;width:100%;max-width:100%}.expression-figure figcaption{font-size:11px;line-height:1.4}.expression-table-wrap{margin:10px 0}.expression-table{border-collapse:collapse;width:100%;max-width:420px;font-size:13px}.expression-table caption{text-align:left;margin-bottom:5px}.expression-table th,.expression-table td{padding:6px 12px;border:1px solid #bdceca;text-align:center}.machine-flow{display:grid;grid-template-columns:1fr auto 2fr auto 1fr;align-items:center;gap:8px;margin:10px 0;font-size:12px}.machine-flow>div{border:1px solid #bdceca;border-radius:5px;padding:8px;text-align:center;min-width:0}.machine-flow small{display:block;margin-bottom:4px}.machine-flow strong{font-size:17px}.print-action{margin:20px;text-align:center}button{font:inherit;padding:10px 18px}.sample-label{font-weight:600;letter-spacing:.05em;text-transform:uppercase}.equation-panels{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px}.equation-panels section{padding:8px;border:1px solid #bdceca;min-width:0}.equation-panels h3{font-size:12px}.equation-panels math{font-size:18px}.equation-steps{font-size:13px;padding-left:20px}.angle-figure{margin:1rem 0}.angle-figure svg{display:block;width:100%;max-height:360px}.angle-figure figcaption{font-size:.875rem;line-height:1.5;color:#526a77}.angle-geometry text{font:21px 'Segoe UI','Microsoft JhengHei',sans-serif;text-anchor:middle;fill:#173349}.geometry-line{stroke:#173349;stroke-width:2.4;fill:none}.geometry-arc{stroke:#176d65;stroke-width:1.8;fill:none}.geometry-parallel{stroke:#173349;stroke-width:2.2;fill:none}.angle-figure svg{height:200px!important;max-height:none;width:100%}.angle-figure figcaption{font-size:11px} @media print{@page{size:A4;margin:0}body{background:#fff}.paper-page{margin:0;width:210mm;height:297mm;min-height:0;box-shadow:none}.print-action{display:none}a{color:inherit;text-decoration:none}}`;
function isSideBySidePaper(spec){
 return spec.items.every(({question})=>['simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure','circle-sector'].includes(question.diagram?.type));
}
function isGroupedPaper(spec){
 return spec.items.every(({question})=>question.diagram?.type==='grouped-means');
}

export function paginate(spec,key=false){
 if(spec.items.every(i=>i.question.diagram?.type==='investigations-grid'))return spec.items.map((item,start)=>({items:[item],start}));
 // Unit 16 diagrams and Unit 30 tables share a row with the choices.
 // Match pupil and key page breaks even if a teacher changes the working space.
 if(isSideBySidePaper(spec)||isGroupedPaper(spec)){
  return Array.from({length:Math.ceil(spec.items.length/2)},(_,i)=>({start:2*i,items:spec.items.slice(2*i,2*i+2)}));
 }
 const pages=[];let current=[],height=0,start=0;
 for(let i=0;i<spec.items.length;i++){
  const item=spec.items[i],q=item.question;
  // Conservative block budget, with the original question kept together.
  const promptLines=Math.max(1,Math.ceil(q.prompt[spec.lang].length/(spec.lang==='zh'?36:80)));
  const solutionLines=Math.max(1,Math.ceil(q.solution[spec.lang].length/(spec.lang==='zh'?32:65)));
  const expressionTask=(['simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure','circle-sector','grouped-means','pythagoras','congruent-triangle','solid-figure'].includes(q.diagram?.type)||q.id.startsWith('PD')||q.id.startsWith('ME')||q.id.startsWith('CT')||q.id.startsWith('OD')||q.id.startsWith('PG')||q.id.startsWith('IX')||q.id.startsWith('LI')||q.id.startsWith('RI')||q.id.startsWith('BC')||q.id.startsWith('EX')||q.id.startsWith('EQ')||q.id.startsWith('GE')),optionLines=q.options?q.options.reduce((n,o)=>n+Math.max(1,Math.ceil(optionLabel(o,spec.lang).length/(spec.lang==='zh'?28:60))),0):0;
  const placement=q.diagram?.type==='signed-placement';
  const graphCost=q.options?.some(o=>o.diagram)?q.options.length*110:0;
  const solving=q.contract.type==='linear-inequality';
  const largeDrawing = (q.id.startsWith('PG') || q.diagram?.type==='solid-figure') && q.contract.type === 'manual';
  const type=q.diagram?.type;
  const diagramCost=type==='investigations-grid'?470:type==='simultaneous-grid'?340:type==='identities-grid'?300:type==='polynomials-grid'?300:type==='probability-grid'?300:type==='changes-figure'?300:type==='section-figure'?300:type==='centres-figure'?300:type==='mensuration-figure'?300:type==='quad-figure'?300:type==='similar-figure'?300:type==='circle-sector'?300:type==='grouped-means'?300:type==='pythagoras'?320:type==='congruent-triangle'?(['construction','investigate'].includes(q.model.kind)&&!key?460:q.model.kind==='halves'?60:300):type==='solid-figure'?(q.model.kind==='sketch'&&!key?0:310):type==='perimeter-length'?200:type==='signed-placement'?155:type==='ratio-plan-key'?245:type==='ratio-link'?170:type==='percentage-periods'?235:type==='percentage-offers'?170:type==='estimation-receipt'?220:type==='short-division'?(key?345:260):type==='inquiry'?(key?550:450):type==='presentation'?(key?520:365):type==='measurement'?(key?290:200):type==='central-data'?(q.model.kind!=='raw'||(key&&q.id==='CT05')?270:150):
    type==='organisation-data'?310:type==='coordinate-grid'?335:type==='angle-geometry'?280:type==='signed-line'?185:
    q.diagram?(expressionTask?165:90):0;
  const cost=(largeDrawing && !key ? 310 : 0)+(q.id==='LI07'||q.id==='LI08'?200:0)+(solving?key?155:120:0)+graphCost+promptLines*23+50+diagramCost+(!placement&&q.options?expressionTask?optionLines*23:28:0)+(key?Math.max(115,solutionLines*23+100):item.lines*24+28)+28;
  if(current.length&&(current.length>=spec.layout.perPage||height+cost>810)){pages.push({items:current,start});current=[];height=0;start=i;}
  current.push(item);height+=cost;
 }
 if(current.length)pages.push({items:current,start});return pages;
}
function paperCorrectOption(q,lang,numbered){
 const index=q.options.findIndex(option=>option.id===q.answer);
 if(numbered)return (index+1)+' · '+escape(optionLabel(q.options[index],lang));
 return String.fromCharCode(65+index);
}

function paperAnswerLine(q,lang,numbered){
 const zh=lang==='zh';
 if(q.diagram?.type==='measurement'&&q.contract.type==='manual'){
  return zh?'結論及覆核方法：____________________':'Conclusion and repeat check: ____________________';
 }
 if(['pythagoras','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure'].includes(q.diagram?.type)&&q.contract.type==='manual')return zh?'結論：____________________________':'Conclusion: ____________________________';
 if(q.diagram?.type==='congruent-triangle'&&q.contract.type==='manual')return ['construction','investigate'].includes(q.model.kind)?(zh?'作圖及弧線見上圖。':'Construction and compass arcs on the figure above.'):(zh?'證明：見以上步驟。':'Proof in the working above.');
 if(q.diagram?.type==='solid-figure'&&q.contract.type==='manual')return zh?'我所標示的垂直關係：____________________':'The perpendicular I marked: ____________________';
 const label=numbered?(zh?'選項編號':'Choice number'):
  ['inquiry','investigations-grid'].includes(q.diagram?.type)?(zh?'猜想或結論':'Conjecture or conclusion'):
  q.contract.type==='frequency-table'?(zh?'總頻數':'Total frequency'):(zh?'答案':'Answer');
 const unit=['measurement','pythagoras','grouped-means','simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure','circle-sector'].includes(q.diagram?.type)?q.answerUnit?.[lang]:'';
 const reason=['simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure','circle-sector','grouped-means'].includes(q.diagram?.type)?(zh?'　請在上方寫出理由。':'　Explain in the space above.'):q.manualReason&&!['inquiry','investigations-grid'].includes(q.diagram?.type)?(zh?'　理由：____________________':'　Reason: ____________________'):'';
 return label+': ____________________'+(unit?' '+escape(unit):'')+reason;
}

export function renderPaper(spec,fingerprint,key=false){
 const investigationPaper=spec.items.every(({question})=>['inquiry','investigations-grid'].includes(question.diagram?.type));
 const measurementPaper=spec.items.every(({question})=>question.diagram?.type==='measurement');
 const asPaper=isSideBySidePaper(spec);
 const gmPaper=isGroupedPaper(spec);
 const pyPaper=spec.items.every(({question})=>question.diagram?.type==='pythagoras');
 const congruencePaper=spec.items.every(({question})=>question.diagram?.type==='congruent-triangle');
 const hasCompassTask=congruencePaper&&spec.items.some(({question})=>['construction','investigate'].includes(question.model.kind));
 const explainChoices=spec.items.some(({question})=>question.options&&question.manualReason);
 const zh=spec.lang==='zh',pages=paginate(spec,key),pilot=spec.items.some(i=>i.question.resourceState==='author-draft');
 return pages.map(({items,start},pi)=>`<section class="paper-page"${asPaper?' data-as':gmPaper?' data-gm':''}><header class="paper-header"><p class="sample-label">${zh?'原型示例練習':'Prototype sample paper'}${key?zh?' · 答案及評閱指引':' · Solutions & review guide':''}</p><h1>${escape(spec.title)}</h1><div class="paper-meta"><span>${zh?'姓名：________________　班別：________':'Name: ____________________  Class: ________'}</span><span>${zh?'總分':'Total marks'}: ${spec.items.reduce((s,x)=>s+x.marks,0)}</span></div><p>${asPaper&&spec.items.every(i=>i.question.diagram.type==='simultaneous-grid')?(zh?'毋須使用計算機。用直尺畫線。除估讀外，寫出準確答案及步驟。':'No calculator needed. Use a ruler. Show working and give exact answers except for estimates.'):asPaper&&spec.items.every(i=>['polynomials-grid','identities-grid'].includes(i.question.diagram.type))?(zh?'毋須使用計算機。寫出準確答案和步驟。因式分解題須以積作答。':'No calculator needed. Show exact working. Give factorisations as products.'):asPaper&&spec.items.every(i=>i.question.diagram.type==='probability-grid')?(zh?'可用計算機。以分數或準確數值作答，列出結果並解釋理由。':'Calculators allowed. Give fractions or exact numbers. List outcomes and explain your answers.'):asPaper&&spec.items.some(i=>['centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure'].includes(i.question.diagram.type))?(zh?'可用計算機。寫出準確答案、理由和所需單位。勿量度圖形。':'Calculators allowed. Give exact answers, reasons and units where needed. Do not measure sketches.'):asPaper?(zh?'可用計算機。列出步驟、理由和單位。除非題目另有指示，否則保留 π。圖形只供參考。':'Calculators allowed. Show working, reasons and units. Keep π unless directed otherwise. Do not measure the figures.'):gmPaper?(zh?'可用計算機。列出計算步驟和理由，並在適當處註明單位。答案毋須捨入。':'Calculators allowed. Show working and reasons. Include units where appropriate. Do not round.'):pyPaper?(zh?'寫出計算及理由。使用準確值，並在適當處註明單位。':'Show your calculations and reasons. Use exact values and include units where appropriate.'):congruencePaper?(hasCompassTask?(zh?'作圖題請用圓規和無刻度直尺，並保留作圖弧線。':'For construction questions use compasses and an unmarked straightedge. Keep your compass arcs visible.'):(zh?'請配對對應頂點，並寫出計算及推論的理由。':'Match corresponding vertices and give a reason for your calculations and deductions.')):investigationPaper?(zh?'寫下猜想、試過的情況及支持結論的證據。':'Record your conjecture, the cases you tried and the evidence for your conclusion.'):measurementPaper?(zh?'寫出計算步驟，並用量度記錄說明你的答案。':'Show your calculations and use the measurements to explain your answers.'):explainChoices?(zh?'課堂練習。請列出所需步驟。選擇題若要求說明，也須寫出理由。':'Classroom practice. Show your working. When a question asks for a reason, explain your choice.'):(zh?'非官方考試試卷。除選擇題外，請列出必要步驟。':'Not an official examination paper. Show necessary working except for selection questions.')}</p></header>${items.map((item,j)=>{const q=item.question,side=asPaper&&q.options||gmPaper&&q.options&&q.id!=='GM03',numbered=q.diagram?.type==='measurement'&&q.options&&spec.layout.measurementChoices==='numbered';const seLayout=asPaper&&!key&&['SE03','SE04','SE05'].includes(q.id)?(q.id==='SE05'?'se-estimate':'se-draw'):'';
 return `<article class="paper-question"><header><h2>${start+j+1}. ${escape(q.prompt[spec.lang])}</h2><span>(${item.marks})</span></header>${math(q.math,q.id,spec.lang)}${seLayout?`<div class="${seLayout}">`:''}${side?(asPaper?'<div class="as-side">':'<div class="gm-side">'):''}${diagram(q.id==='RI09'&&key?{...q,diagram:{...q.diagram,phase:'worked'}}:q,spec.lang,key)}${q.options?.some(o=>o.diagram)?`<div class="paper-options">${q.options.map((o,oi)=>`<div class="paper-graph-option"><strong>${String.fromCharCode(65+oi)}.</strong>${optionContent(o,spec.lang)}</div>`).join('')}</div>`:q.options&&(['simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','section-figure','changes-figure','quad-figure','similar-figure','circle-sector','grouped-means','pythagoras','congruent-triangle','solid-figure'].includes(q.diagram?.type)||q.id.startsWith('EX')||q.id.startsWith('EQ')||q.id.startsWith('GE')||q.id.startsWith('PG')||q.id.startsWith('OD')||q.id.startsWith('PD')||q.id.startsWith('CT')||q.diagram?.type==='measurement')?`<ol type="${numbered?'1':'A'}" class="paper-reading-choices${gmPaper&&q.id==='GM03'?' gm-compact':''}">${q.options.map(o=>`<li>${optionContent(o,spec.lang)}</li>`).join('')}</ol>`:q.options&&q.diagram?.type!=='signed-placement'?`<p>${q.options.map((o,oi)=>`${String.fromCharCode(65+oi)}. ${optionContent(o,spec.lang)}`).join('　　')}</p>`:''}${side?'</div>':''}${key?`<div class="solution">${escape(q.solution[spec.lang])}${inequalitySolutionDiagram(q,spec.lang)}${q.options?`<p>${zh?'正確選項':'Correct option'}: ${paperCorrectOption(q,spec.lang,numbered)}</p>`:''}<p>${zh?'本機示例評分':'Local sample marking'}: ${escape(markingGuide(item,spec.lang))}</p></div>`:`${q.contract.type==='linear-inequality'?`<div class="inequality-sketch-space">${zh?'數線繪圖區（人手評閱）':'Number-line drawing space (manual review)'}</div>`:''}${(q.id.startsWith('PG')||q.diagram?.type==='solid-figure')&&q.contract.type==='manual'?`<div class="polygon-drawing-space">${zh?'繪圖區':'Drawing space'}</div>`:''}${q.id==='RI09'?`<div class="construction-space"><span>${zh?'繪圖區：標示各點並保留圓弧。':'Drawing space: label points and retain compass arcs.'}</span></div>`:''}${Array.from({length:item.lines},()=>'<div class="paper-work"></div>').join('')}<p class="paper-answer">${paperAnswerLine(q,spec.lang,numbered)}</p>`}${seLayout?'</div>':''}</article>`;}).join('')}<footer class="paper-footer"><span>${escape(fingerprint.slice(0,12))} · ${key?'KEY':'PAPER'} · ${escape(spec.lang.toUpperCase())}</span><span>${pi+1} / ${pages.length}</span></footer></section>`).join('');
}
export function printableDocument(spec,fingerprint,key){return `<!doctype html><html lang="${spec.lang==='zh'?'zh-Hant':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(spec.title)} - ${key?'Solutions':'Paper'}</title><style>${paperCSS}</style><div class="print-action"><button onclick="window.print()">Print / Save as PDF · 列印 / 儲存為 PDF</button></div>${renderPaper(spec,fingerprint,key)}</html>`;}
