import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

const experiences = [
  {
    period: "December 2026 – Present",
    title: "Junior Level Designer",
    company: "Mortalis Game",
    logo: "data:image/webp;base64,UklGRjIEAABXRUJQVlA4ICYEAACQFQCdASpaAFoAPm00lUgkIyIhI5QLgIANiWkAE9hfdefY8b+xeUOe3/l96gd6OwpvWVyvfu6l+Br+U/2/8xOZFoAfx7+c/7P7kvji/yfuZ9u/0T/w/8J8Cn6uf7HsYehX+wBZxwzSUehU4rGXFeXhDO7Cc/wutKTnPSjnKRJj2rOgwus+stR6fqpsk7KgvFYhWO/CLh4t2Ih/F/zmVZp9LOAgN40p0RUriOpL3ONfERHFxaPAAP78qABWeS5Nlbe9/IN4uhP5rAAh6UbZLGdxK5ha8vL+VkPr1CWFn8/mERWFVv8tZP6m5MLW5J5AyZSFO2s/Lpx//Q7f6m3OCJYdozGSPhw9XT7oxeR3E7l1tvq7ao3BZEYsYP/oWdWkiPkeS2wnZrATjwsgsIKhjt6q7V+9ocJx+0DH0XPLKT7yGxb7LOFY7u1MA5oSI/ShXYT8NcYXtEt1sfoBefjeXKdTmr2SaEwihoNj8HBaPzsbqua0VNEYHCRITJzzpY4LpgZJyL3FsUaYX1uJzOOwc0tdRS57jJ0Cn9Ian4ytfYo3U+qmik6LVCpadbv/0ECHFHBd0T4y1p+S5lh+NIgLnITVL/wzYbTHgiYtkGTuuViJ90Hy5qAS2niDXV21hh7YlhCJrfgFj5v6OzUjgM60osD9yXdMzNBaYUofQ3UqxNv3W17ObskINQfIuNlH4YWxbspLdExNj7HIYwFM1nFqnD/5PntzEAgL0UXeX/p7pOXom1NU5+NJRoM2yZRyt06dr/HDoClMyrs1c7M1lyG4GlQq6zdPh2jQiONXexft5jcgqk0nnMkEbt/wyizCNtpLqMooBD+6iYKdgazDxfivLAG/bYlWXtJ5AC74b0NVSrNXA5F+35dW5PGGznPwUIvI7r+rKUegyifv21gG16jOEHcl71bl3m2PJToT/J5FQsJj9p+PJwVi2+Sr+n/zH3g9HSfzBrGNTxK3SFGWwWJF++DAeZx8lU/i8ZxehDCG+v7sqaPYvNlKXIuuyvUw7NPE5brBsrwTCx/3AxL1eWgH3+BC8XKTq8hozmduSQ1z7JPXngEcPbzsdWRliDwJ0Hx8F6EzNuY0r/nvBxo/ueMDYD/Zf+V8p0CKcwQ5271ixv8GVuFuRznApiqcXkvcbyZBY0xT4bTWtGtqBjyY2ajDR4opBIWDbQO2q0KGqNDjKMNc33DXgUW1trG0RHGzohdE9xwYDnDf1k21dYNX1T2T09IucCtXPMWBRxzd4Z0t/Mav5ebf8SSYf1yB/8hlH/5KseRjNPBAl6hRLlw8l+Fg8bn+c8yN3NhsZK7EDogGbjQz7nvYWC1BdX4FA1HLllvniGgwbOe3938aOxnn/3O968FXylPQq8MzD3xJ0X9XvhS+JhDSTBLyFSgg3Qdx4oVblJXbOAAAAAA=",
    website: "https://mortalisgame.com/",
    logoLabel: "Mortalis Game",
    location: "Remote",
    description: "Joined the Mortalis development team as a Junior Level Designer.",
  },
    {
    period: "April – October 2026",
    title: "Level Designer Intern",
    company: "Silkroad Studios",
    logo: "/images/silkroad%20studios%20timeline%20logo.jpg",
    website: "https://silkroadstudios.net/",
    logoLabel: "Silkroad Studios",
    location: "Denmark • Remote",
    description: "Completed a six-month Level Design internship, redesigning Fishing Village and building the Ascension vertical parkour challenge for Yokai Tales: Fox. Focused on player flow, traversal metrics, playtesting and Unreal Engine Blueprint implementation.",
  },
  {
    period: "2024 – 2026",
    title: "Game Design Student (Systems Design Specialization)",
    company: "Futuregames",
    logo: "/images/futruegames%20timeline%20logo.jpg",
    website: "https://futuregames.se/pl/",
    logoLabel: "Futuregames",
    location: "Warsaw, Poland",
    description: "Studied game design with a focus on systems design, technical level design, and gameplay logic. Developed solo and team-based projects using Unreal Engine, with emphasis on player flow, mechanics design, and interactive systems.",
  },
  {
    period: "2023 – 2024",
    title: "3D Artist",
    company: "Polycrab",
    logo: "/images/polycrab%20timeline%20logo.jpg",
    website: "https://www.polycrab.com/",
    logoLabel: "Polycrab",
    location: "India",
    description: "Created and delivered detailed, optimized 3D product assets for visualization projects. Worked across modeling, texturing, and asset optimization while meeting production deadlines and maintaining visual consistency.",
  },
  {
    period: "2020 – 2023",
    title: "JNAFAU",
    company: "Jawaharlal Nehru Architecture and Fine Arts University",
    logo: "/images/jawaharlal%20nehru%20architecture%20finearts%20timeline%20logo.png",
    website: "https://jnafau.ac.in/",
    logoLabel: "JNAFAU",
    location: "Hyderabad, India",
    description: "Built a strong foundation in 3D art, animation, and visual storytelling. Developed skills in composition, lighting, and asset creation, which later informed my transition into level design and game development.",
  },
];

const ExperienceSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-20 px-6" ref={ref}>
      <div className="max-w-4xl mx-auto relative">
        {/* Section header */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-px bg-primary" />
            <span className="font-heading text-sm tracking-[0.2em] text-primary uppercase">
              Career
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gradient">
          Education & Experience Timeline
          </h2>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <motion.div
            className="absolute left-[7px] top-0 bottom-0 w-px bg-gradient-to-b from-primary via-primary/30 to-transparent"
            initial={{ scaleY: 0, originY: 0 }}
            animate={isInView ? { scaleY: 1 } : {}}
            transition={{ duration: 1.5, delay: 0.3 }}
          />

          {/* Experience items */}
          <div className="space-y-12">
            {experiences.map((exp, index) => (
              <motion.div
                key={index}
                className="relative pl-10"
                initial={{ opacity: 0, x: -30 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.3 + index * 0.15 }}
              >
                {/* Timeline node */}
                <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-background border-2 border-primary shadow-[0_0_10px_hsla(262,83%,58%,0.3)]">
                  <div className="absolute inset-1 rounded-full bg-primary neon-pulse" />
                </div>

                {/* Content */}
                <div className="group flex items-start gap-3 sm:gap-5">
                  <a
                    href={exp.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${exp.logoLabel} website (opens in a new tab)`}
                    title={`Visit ${exp.logoLabel} website`}
                    className="relative mt-1 flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-white transition-[box-shadow,border-color] duration-300 hover:border-primary/70 hover:shadow-[0_0_12px_hsla(262,83%,58%,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                  >
                    <img src={exp.logo} alt={exp.logoLabel + " logo"} width={45} height={45} loading="lazy" decoding="async" className="h-full w-full rounded-[7px] object-contain" />
                    <span
                      aria-hidden="true"
                      className="absolute -right-1.5 -top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-violet-300/40 bg-violet-600 text-white shadow-[0_0_5px_rgba(139,92,246,0.25)]"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                  </a>
                  <div className="min-w-0 flex-1">
                  <span className="font-heading text-sm text-primary tracking-wider">
                    {exp.period}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-gradient mt-1 group-hover:text-glow transition-all duration-300">
                    {exp.title}
                  </h3>
                  <p className="font-heading text-sm text-muted-foreground mt-1">
                    {exp.company} • {exp.location}
                  </p>
                  <p className="font-body text-muted-foreground mt-3 leading-relaxed">
                    {exp.description}
                  </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;