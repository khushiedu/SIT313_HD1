function Card({ item }) {
    return (
        <article className="card">
            <img
                src={item.image}
                alt={item.title}
                className="card-image"
            />
            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <div className="card-meta">
                <span aria-label={`${item.rating} out of 5 stars`}>
                    <span className="star" aria-hidden="true">★</span> {item.rating}
                </span>
                <span>{item.author}</span>
            </div>
        </article>
    );
}

export default Card;