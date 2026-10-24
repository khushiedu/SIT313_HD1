import PersonalSite from "../components/PersonalSite.jsx";
import CardSection from "../components/CardSection.jsx";
import { articles, tutorials } from "../../../data/data.js";

function HomePage() {
  return (
    <>
      {/* The homepage combines the personal introduction with featured learning content. */}
      <PersonalSite />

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
    </>
  );
}

export default HomePage;