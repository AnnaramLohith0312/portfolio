import { PrintScene } from "../showcase/PrintScene";

function TrackPrint({ ranked }: { ranked: boolean }) {
  return <>
    <div className="record-head"><b>SpotifyIQ</b><span>{ranked ? "02" : "01"} / 02</span></div>
    <div className="record-title">{ranked ? "Rank" : "Cluster"}</div>
    <dl className="record-lines">
      <div><dt>{ranked ? "Compare" : "Start with"}</dt><dd>{ranked ? "Audio features" : "One track"}</dd></div>
      <div><dt>{ranked ? "Sort by" : "Search"}</dt><dd>{ranked ? "Cosine similarity" : "Same cluster"}</dd></div>
    </dl>
    <div className="record-foot">Process illustration</div>
  </>;
}

export function SpotifyFlow() {
  return <PrintScene eyebrow="SpotifyIQ / Song recommendations" title="From one track to a shortlist" steps={[
    {label:"1. Group",caption:"Group songs by audio features. Find the selected track’s cluster. Keep the other tracks in that group as candidates.",print:<TrackPrint ranked={false}/>},
    {label:"2. Rank",caption:"Use cosine similarity to compare each candidate’s audio features with the original track. The closest matches come first.",print:<TrackPrint ranked/>}
  ]}/>;
}
