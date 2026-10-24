import { useState } from "react";

function NewPostPage() {
  const [postType, setPostType] = useState("question");

  // One state value for each input box
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState(""); // question only
  const [abstract, setAbstract] = useState("");       // article only
  const [articleText, setArticleText] = useState(""); // article only
  const [tags, setTags] = useState("");

  // Checks the shared title and tags, then the fields needed for the selected post type.
  function validate() {
    if (title.trim().length < 5) {
      return "Please enter a title (at least 5 characters).";
    }
    if (postType === "question") {
      if (description.trim().length < 10) {
        return "Please describe your problem (at least 10 characters).";
      }
    } else {
      if (abstract.trim().length < 10) {
        return "Please enter an abstract (at least 10 characters).";
      }
      if (articleText.trim().length < 30) {
        return "Please enter your article text (at least 30 characters).";
      }
    }
    const tagList = tags.split(",").map((t) => t.trim()).filter((t) => t !== "");
    if (tagList.length === 0) {
      return "Please add at least 1 tag.";
    }
    if (tagList.length > 3) {
      return "You can add up to 3 tags only.";
    }

    return "";
  }
  // Only show the success message and clear fields after all post details are valid.
  function handlePost(e) {
    e.preventDefault();

    const message = validate();
    if (message) {
      alert("Error: " + message); 
      return;
    }
    alert("Your post has been sent!");

    setTitle("");
    setDescription("");
    setAbstract("");
    setArticleText("");
    setTags("");
  }
  return (
    <section className="post-page">
      <form onSubmit={handlePost}>
        <h1 className="post-bar">New Post</h1>

        <div className="post-type">
          <span>Select Post Type:</span>
          <label>
            <input
              type="radio"
              name="postType"
              value="question"
              checked={postType === "question"}
              onChange={(e) => setPostType(e.target.value)}
            />
            Question
          </label>
          <label>
            <input
              type="radio"
              name="postType"
              value="article"
              checked={postType === "article"}
              onChange={(e) => setPostType(e.target.value)}
            />
            Article
          </label>
        </div>

        <h2 className="post-bar">What do you want to ask or share</h2>

        <label className="post-field">
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              postType === "question"
                ? "Start your question with how, what, why, etc."
                : "Enter a descriptive title"
            }
          />
        </label>
        {postType === "question" ? (
          <label className="post-field">
            Describe your problem
            <textarea
              className="tall"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        ) : (
          <>
            <label className="post-field">
              Abstract
              <textarea
                className="short"
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Enter a 1-paragraph abstract"
              />
            </label>

            <label className="post-field">
              Article Text
              <textarea
                className="tall"
                value={articleText}
                onChange={(e) => setArticleText(e.target.value)}
                placeholder="Enter your article text"
              />
            </label>
          </>
        )}
        <label className="post-field">
          Tags
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder={"Please add up to 3 tags (separated by commas) to describe what your " + postType + " is about e.g., Java"}
          />
        </label>
        <div className="post-actions">
          <button type="submit" className="post-submit">Post</button>
        </div>
      </form>
    </section>
  );
}

export default NewPostPage;