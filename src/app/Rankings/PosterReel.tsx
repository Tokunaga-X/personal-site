import home from "../data/rank-home.json";

// Two depths on each side keep the centre readable while the covers cross.
const covers = [
  home.movies[0], home.tv[5], home.movies[2], home.tv[2],
  home.movies[1], home.tv[3], home.movies[4], home.tv[0],
];

export default function PosterReel() {
  return (
    <div className="poster-reel" id="poster-reel" aria-hidden="true">
      <div className="reel-stage">
        <div className="reel-covers">
          {covers.map((item) => (
            <img key={item.id} src={item.poster} loading="lazy" decoding="async" alt="" />
          ))}
        </div>
        <div className="reel-title">
          <span>Personal</span>
          <em>Favorites</em>
        </div>
      </div>
    </div>
  );
}
