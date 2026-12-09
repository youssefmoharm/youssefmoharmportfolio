import Header from "./components/Header";
import Hero from "./sections/Hero";
import Method from "./sections/Method";
import Work from "./sections/Work";
import About from "./sections/About";
import Experience from "./sections/Experience";
import Certificates from "./sections/Certificates";
import Contact from "./sections/Contact";

export default function App() {
  return (
    <div className="grain">
      <a
        href="#method"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <Header />
      <main>
        <Hero />
        <Method />
        <Work />
        <About />
        <Experience />
        <Certificates />
        <Contact />
      </main>
    </div>
  );
}
