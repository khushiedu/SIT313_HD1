import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api.js";

function NewPostPage() {
  const { user, token } = useAuth();
  const [postType, setPostType] = useState("question");
  const [postPlan, setPostPlan] = useState("free");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [abstract, setAbstract] = useState("");
  const [articleText, setArticleText] = useState("");
  const [tags, setTags] = useState("");

  function validate() {
    if (title.trim().length < 5) {
      return "Please enter a title (at least 5 characters).";
    }

    // Questions and articles have different required fields.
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

    // Ignore empty tags, like the extra space after a comma.
    const tagList = tags.split(",").map((t) => t.trim()).filter((t) => t !== "");
    if (tagList.length === 0) {
      return "Please add at least 1 tag.";
    }
    if (tagList.length > 3) {
      return "You can add up to 3 tags only.";
    }

    return "";
  }

  async function handlePost(e) {
    e.preventDefault();

    // Posts need an account, and the server checks the token again.
    if (!user) {
      alert("Error: Please log in to create a post.");
      return;
    }

    const message = validate();
    if (message) {
      alert("Error: " + message);
      return;
    }

    const result = await apiRequest("/posts", {
      method: "POST",
      token,
      body: {
        type: postType,
        plan: postPlan,
        title,
        description,
        abstract,
        articleText,
        tags: tags.split(",").map((t) => t.trim()).filter((t) => t !== ""),
      },
    });

    if (!result.ok) {
      alert("Error: " + result.data.message);
      return;
    }

    alert(result.data.message);

    // Clear the form after the post has been saved.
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

        <div className="post-type">
          <span>Select Post Plan:</span>
          <label>
            <input
              type="radio"
              name="postPlan"
              value="free"
              checked={postPlan === "free"}
              onChange={(e) => setPostPlan(e.target.value)}
            />
            Free
          </label>
          <label>
            <input
              type="radio"
              name="postPlan"
              value="paid"
              checked={postPlan === "paid"}
              onChange={(e) => setPostPlan(e.target.value)}
            />
            Paid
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