const AscensionLevelDesign = () => (
  <section className="mt-12 mb-8" aria-labelledby="ascension-level-design">
    <div className="bg-primary/60 rounded-md px-4 py-3 mb-6">
      <h3 id="ascension-level-design" className="font-display text-lg font-semibold text-foreground text-center">
        Level Design
      </h3>
    </div>
    <p className="font-body text-muted-foreground leading-relaxed">
      The level is divided into three difficulty stages — <strong className="font-semibold text-primary">Easy, Medium, and Hard</strong> — creating a gradual increase in challenge. Each stage builds upon the previous one, encouraging players to master and combine gameplay mechanics. This progression creates a balanced difficulty curve while maintaining engaging gameplay pacing throughout the vertical climb.
    </p>
    <div className="mt-6 flex justify-center">
      <img
        src="/images/Yokaitaleschallenge-level-pacing-tension-graph.png"
        alt="Ascension level design pacing and tension graph"
        loading="lazy"
        decoding="async"
        className="w-full max-w-5xl h-auto object-contain rounded-lg"
      />
    </div>
  </section>
);

export default AscensionLevelDesign;
