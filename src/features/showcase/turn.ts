export function attach(root: HTMLElement) {
  const stack = root.querySelector<HTMLElement>(".scene-stack")!;
  let turn: Animation | undefined;
  const change = () => {
    turn?.cancel();
    const direction = root.querySelector('input[value="1"]:checked') ? 1 : -1;
    turn = stack.animate([
      {transform:"translateZ(0) rotateY(0)"},
      {transform:`translateZ(28px) rotateY(${direction * 11}deg) rotateX(4deg)`, offset:.38},
      {transform:"translateZ(0) rotateY(0)"}
    ], {duration:420, easing:"ease-in-out"});
  };
  root.dataset.depth = "ready";
  root.addEventListener("change", change);
  return () => {
    root.removeEventListener("change", change);
    turn?.cancel();
    delete root.dataset.depth;
  };
}
