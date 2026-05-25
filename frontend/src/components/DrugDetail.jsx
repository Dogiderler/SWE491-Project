import React from "react";

function DrugDetail({ drug, onBack }) {
  if (!drug) return null;

  // format text with bold
  const formatText = (text) => {
    if (!text || typeof text !== "string") return <span>{text}</span>;

    // catch dosages using regex
    const dosageRegex = /(\d+(?:\.\d+)?\s?(?:mg|mcg|g|ml|tablet|capsule)s?)/gi;
    const parts = text.split(dosageRegex);

    return (
      <span>
        {parts.map((part, i) => {
          if (dosageRegex.test(part)) {
            return <strong key={i}>{part}</strong>;
          } else {
            return <span key={i}>{part}</span>;
          }
        })}
      </span>
    );
  };

  return (
    <div className="drug-detail">
      <button className="back-button" onClick={onBack}>
        ← Back to Results
      </button>

      <div className="detail-header">
        <h2>{drug.name}</h2>
        <span className="generic-name">{drug.generic_name}</span>
      </div>

      <div className="detail-grid-modern">
        <div className="detail-card-compact">
          <h3>Indications & Usage</h3>
          <div className="scroll-content">
            {formatText(drug.description)}
          </div>
        </div>

        <div className="detail-card-compact">
          <h3>Dosage & Administration</h3>
          <div className="scroll-content">
            {formatText(drug.dosage)}
          </div>
        </div>

        <div className="detail-card-compact warning">
          <h3>Warnings & Side Effects</h3>
          <div className="scroll-content">
            {Array.isArray(drug.side_effects) ? (
              <ul className="side-effects-list">
                {drug.side_effects.map((effect, index) => (
                  <li key={index}>{formatText(effect)}</li>
                ))}
              </ul>
            ) : (
              formatText(drug.side_effects)
            )}
          </div>
        </div>

        <div className="detail-card-compact warning">
          <h3>Interactions</h3>
          <div className="scroll-content">
            {Array.isArray(drug.interactions) && drug.interactions.length > 0 ? (
              <ul className="side-effects-list">
                {drug.interactions.map((interaction, index) => (
                  <li key={index}>{formatText(interaction)}</li>
                ))}
              </ul>
            ) : (
              <p>No major interactions listed.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DrugDetail;
