import Navbar from "./components/Navbar.jsx";
import CardSection from "./components/CardSection.jsx";
import Footer from "./components/Footer.jsx";
import { articles, tutorials } from "../data/data.js";

function App() {
  return (
    <>
      <Navbar />

      <CardSection
        id="articles"
        heading="Featured Articles"
        items={articles}
        buttonText="See all articles"
      />
      <CardSection
        id="tutorials"
        heading="Featured Tutorials"
        items={tutorials}
        buttonText="See all tutorials"
      />

      <Footer />
    </>
  );
}

export default App;