const workItems = [
  {
    title: "Embedded Systems",
    image: "https://images.pexels.com/photos/33373082/pexels-photo-33373082.jpeg",
  },
  {
    title: "BMI Calculator",
    image: "https://images.pexels.com/photos/270488/pexels-photo-270488.jpeg",
  },
];

const photos = [
  "https://images.pexels.com/photos/31056507/pexels-photo-31056507.jpeg",
  "https://images.pexels.com/photos/34804000/pexels-photo-34804000.jpeg",
  "https://images.pexels.com/photos/15470542/pexels-photo-15470542.jpeg",
  "https://images.pexels.com/photos/18834541/pexels-photo-18834541.jpeg",
];

function PersonalSite() {
  return (
    <div className="personal-site">
      {/* The banner introduces the portfolio before the project and photo sections. */}
      <div className="banner">
        <img
          src="https://images.pexels.com/photos/30495231/pexels-photo-30495231.jpeg"
          alt="Deakin University"
        />
        <div className="banner-caption">Hey, I'm Khushi</div>
      </div>

      <section id="about" className="about">
        <img
          className="profile-photo"
          src="https://i.pinimg.com/1200x/1b/2e/31/1b2e314e767a957a44ed8f992c6d9098.jpg"
          alt="Profile Picture"
        />
        <p className="about-text">
          I am a full-stack web developer based in Chandigarh, India.
        </p>
        <div className="teal-line"></div>
        <h2 className="heading-large">Here's what I've done so far</h2>
      </section>

      {/* Project and photo lists are rendered from arrays to keep the page easy to update. */}
      <section id="work" className="work">
        <div className="work-list">
          {workItems.map((item) => (
            <div className="work-item" key={item.title}>
              <img src={item.image} alt={item.title} />
              <p>{item.title}</p>
            </div>
          ))}
        </div>

        <div className="teal-line"></div>
        <h2 className="heading-medium">My photos</h2>
      </section>

      <section className="gallery">
        <div className="gallery-grid">
          {photos.map((photo, index) => (
            <img key={photo} src={photo} alt={`Photo ${index + 1}`} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default PersonalSite;