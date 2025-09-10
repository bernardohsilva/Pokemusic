const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

let spotifyToken = null;

async function getSpotifyToken() {
  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    "grant_type=client_credentials",
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString(
            "base64"
          ),
      },
    }
  );
  spotifyToken = response.data.access_token;
  return spotifyToken;
}

async function ensureSpotifyToken(req, res, next) {
  if (!spotifyToken) {
    spotifyToken = await getSpotifyToken();
  }
  next();
}

app.get("/pokemon/:name/music", ensureSpotifyToken, async (req, res) => {
  try {
    const { name } = req.params;

    const pokeResponse = await axios.get(
      `https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`
    );
    const types = pokeResponse.data.types.map((t) => t.type.name);
    const image = pokeResponse.data.sprites.other["official-artwork"].front_default;

    const typeToGenre = {
      fire: "rock",
      water: "chill",
      electric: "electronic dance",
      grass: "acoustic",
      psychic: "ambient",
      fighting: "hip hop",
      ghost: "darkwave",
      dragon: "epic",
      fairy: "pop",
      steel: "metal",
      ice: "lofi",
      ground: "country",
      poison: "industrial",
      flying: "indie",
      bug: "reggae",
      rock: "classic rock",
      normal: "pop rock",
      dark: "trap"
    };

    const fetchPlaylist = async (genre) => {
      let playlist = null;
      let attempts = 0;

      while (!playlist && attempts < 5) { 
        const response = await axios.get(
          "https://api.spotify.com/v1/search",
          {
            headers: { Authorization: `Bearer ${spotifyToken}` },
            params: { q: genre, type: "playlist", limit: 10 },
          }
        );

        const playlists = response.data.playlists.items;
        if (playlists.length > 0) {
          const randomIndex = Math.floor(Math.random() * playlists.length);
          playlist = playlists[randomIndex];
        }
        attempts++;
      }
      return playlist;
    };

    const playlistsByType = await Promise.all(
      types.map(async (type) => {
        const genre = typeToGenre[type] || "pop";
        const playlist = await fetchPlaylist(genre);

        return {
          type,
          genre,
          playlist: {
            name: playlist.name,
            url: playlist.external_urls.spotify,
            image: playlist.images[0]?.url,
          },
        };
      })
    );

    res.json({
      pokemon: name,
      types,
      image,
      playlists: playlistsByType,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Erro ao buscar músicas no Spotify" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend rodando na porta ${PORT}`));
