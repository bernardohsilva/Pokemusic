import React, { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [pokemonName, setPokemonName] = useState("");
  const [pokemonData, setPokemonData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!pokemonName) return;
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:5000/pokemon/${pokemonName}/music`
      );
      setPokemonData(response.data);
    } catch (err) {
      setPokemonData({ error: "Pokémon não encontrado ou problema no servidor" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="header">Pokémusic</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Digite o nome do Pokémon..."
          value={pokemonName}
          onChange={(e) => setPokemonName(e.target.value)}
        />
        <button onClick={handleSearch}>Buscar</button>
      </div>

      {loading && <p className="loading">Carregando...</p>}

      {pokemonData && !pokemonData.error && (
        <div className="pokemon-info">
          <h2 className="header" style={{ fontSize: "2rem", color: "#1DB954" }}>{pokemonData.pokemon}</h2>
          <p>Tipos: {pokemonData.types.join(", ")}</p>

          {pokemonData.image && <img src={pokemonData.image} alt={pokemonData.pokemon} />}

          <h3 style={{ color: "#1DB954", margin: "15px 0" }}>🎶 Playlists por tipo:</h3>
          <div className="playlists">
            {pokemonData.playlists.map((p) => (
              <div key={p.type} className="card">
                <h4>{p.type.toUpperCase()}</h4>
                <p>Gênero: {p.genre}</p>
                {p.playlist ? (
                  <a href={p.playlist.url} target="_blank" rel="noopener noreferrer">
                    <img src={p.playlist.image} alt={p.playlist.name} />
                    <p>{p.playlist.name}</p>
                  </a>
                ) : (
                  <p>Nenhuma playlist encontrada 🎧</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {pokemonData?.error && <p className="error">{pokemonData.error}</p>}
    </div>
  );
}

export default App;
