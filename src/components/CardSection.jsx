import Card from "./Card.jsx";

function CardSection({ id, heading, items, buttonText }) {
    return (
        <section id={id} className="content-section">
            <h2>{heading}</h2>

            <div className="card-grid">
                {items.map((item) => <Card key={item.id} item={item} />)}
            </div>

            <a className="section-link" href={`#${id}`}>{buttonText}</a>
        </section>
    );
}

export default CardSection;