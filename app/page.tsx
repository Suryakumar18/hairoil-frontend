import Image from "next/image";
import Navbar from "./components/navbar";
import Hero from "./components/hero";
import Products from "./components/proucts";
import Ingredients from "./components/ingredients";
import Results from "./components/results";
import About from "./components/about";
import FAQ from "./components/faq";
import Footer from "./components/footer";

export default function Home() {
  return (
   <main className="min-h-screen bg-black text-white">
    <Navbar />
    <Hero />
    <Products />
    <Ingredients />
    <Results />
    <About/>
    <FAQ />
    <Footer />
   </main>
  );
}