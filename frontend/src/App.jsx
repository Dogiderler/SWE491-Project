import { useState } from "react";
import SearchBar from "./components/SearchBar";
import DrugList from "./components/DrugList";
import DrugDetail from "./components/DrugDetail";
import "./App.css";

function App() {
  const [results, setResults] = useState([]);      // state for search results
  const [selected, setSelected] = useState(null);  // state for selected drug
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  // fetch from python backend
  const handleSearch = async (query) => {
    setLoading(true);
    setError("");
    setSelected(null);
    setSearched(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/drugs/search?q=${encodeURIComponent(query)}`
      );
      const data = await response.json();

      // check if api crashed
      if (data.results != null) {
        setResults(data.results);
      } else {
        setResults([]);
        setError("No matching drugs found or API error.");
      }
    } catch (err) {
      setError("Could not connect to the server. Is Flask running?");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // fetch details by id
  const handleSelectDrug = async (drugId) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`http://localhost:5000/api/drugs/${drugId}`);
      const data = await response.json();
      setSelected(data);
    } catch (err) {
      setError("Could not load drug details.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelected(null);
  };

  return (
    <div className="app">
      {/* render the header section */}
      <header className="header">
        <h1 onClick={() => { setSelected(null); setResults([]); setSearched(false); }}
          style={{ cursor: "pointer" }}>
          PharmWRLD
        </h1>
        <p>Search for drugs, dosages, side effects and interactions</p>
      </header>

      {/* render main content components */}
      <main className="main">
        {/* always show search bar */}
        <SearchBar onSearch={handleSearch} />

        {/* show loading text */}
        {loading && <p className="status">Loading...</p>}

        {/* show connection error */}
        {error && <p className="status error">{error}</p>}

        {/* conditionally render detail view */}
        {!loading && selected && (
          <DrugDetail drug={selected} onBack={handleBack} />
        )}

        {/* conditionally render drug list */}
        {!loading && !selected && searched && (
          <DrugList
            drugs={results}
            onSelect={handleSelectDrug}
          />
        )}
      </main>
    </div>
  );
}

export default App;
