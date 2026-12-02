import { Experience } from "@/components/Experience";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollDirector } from "@/components/ScrollDirector";
import { Preloader } from "@/components/ui/Preloader";
import { Cursor } from "@/components/ui/Cursor";
import { Nav } from "@/components/ui/Nav";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { StackMarquee } from "@/components/sections/StackMarquee";
import { Work } from "@/components/sections/Work";
import { Capabilities } from "@/components/sections/Capabilities";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <ScrollDirector />
      <Experience />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <About />
        <StackMarquee />
        <Work />
        <Capabilities />
        <Journey />
        <Contact />
      </main>
    </>
  );
}
