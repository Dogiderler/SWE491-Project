import React from "react";

function DrugList({ drugs, onSelect }) {
  // check for empty array
  if (!drugs || !Array.isArray(drugs) || drugs.length === 0) {
    return <div className="status">No drugs found. Try a different search.</div>;
  }

  return (
    <div className="drug-list">
      <div className="list-header">
        <h2>Search Results ({drugs.length})</h2>
      </div>
      <div className="drug-grid">
        {drugs.map((drug) => {
          // defensive fallback values
          const name = drug.name || "Unknown Drug";
          const genericName = drug.generic_name || "N/A";
          const category = drug.category || "Information";
          const id = drug.id || Math.random().toString();

          return (
            <div
              key={id}
              className="drug-card-modern"
              onClick={() => onSelect(id)}
            >
              <div className="card-content">
                <span className="category-tag">{category}</span>
                <h3>{name}</h3>
                <p className="generic-name-small">{genericName}</p>
              </div>

              <button className="view-details-btn" type="button">
                Details <span>→</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DrugList;
