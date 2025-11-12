require('dotenv').config(); // Load environment variables so Mongo URI is available.

const express = require('express'); // Bring in Express for routing.
const mongoose = require('mongoose'); // Include Mongoose to talk to MongoDB.
const cors = require('cors'); // Import CORS middleware so the API is accessible from the browser.

const Movie = require('./models/movie'); // Pull in the Movie model definition.

const app = express(); // Create the Express application instance.

app.use(cors()); // Enable CORS for all incoming requests.
app.use(express.json()); // Parse incoming JSON bodies into req.body.

mongoose.connect(process.env.MONGODB_URI); // Kick off the MongoDB connection using the env URI.
mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}`); // Log when the DB connection is ready.
});
mongoose.connection.on('error', err => {
  console.error('Mongo connection error:', err); // Surface any connection errors for debugging.
});

app.get('/movies', async (req, res) => {
  try {
    const movies = await Movie.find().lean(); // Fetch every movie document as plain objects.
    res.status(200).json({ movies }); // Send back a success response with the movie array.
  } catch (err) {
    console.error(err); // Log unexpected issues.
    res.status(500).json({ error: 'Failed to fetch movies' }); // Return a server error to the client.
  }
});

app.post('/movies', async (req, res) => {
  try {
    const created = await Movie.create(req.body); // Insert a new movie using the posted payload.
    res.status(201).json(created); // Respond with the created document and 201 status.
  } catch (err) {
    console.error(err); // Log validation or other errors.
    res.status(400).json({ error: err.message }); // Send validation details back to the caller.
  }
});

app.put('/movies/:movieId', async (req, res) => {
  try {
    const updated = await Movie.findByIdAndUpdate(req.params.movieId, req.body, {
      new: true, // Ask Mongoose to return the updated document.
      runValidators: true // Ensure schema validation also happens on updates.
    });
    if (!updated) return res.status(404).json({ message: 'Movie not found' }); // Handle missing IDs.
    res.status(200).json(updated); // Return the updated document.
  } catch (err) {
    console.error(err); // Log errors such as invalid IDs or validation failures.
    res.status(400).json({ error: err.message }); // Report the issue to the client.
  }
});

app.delete('/movies/:movieId', async (req, res) => {
  try {
    const deleted = await Movie.findByIdAndDelete(req.params.movieId); // Remove the specified movie.
    if (!deleted) return res.status(404).json({ message: 'Movie not found' }); // Missing ID path.
    res.status(200).json(deleted); // Return the deleted record for confirmation.
  } catch (err) {
    console.error(err); // Catch unexpected failures.
    res.status(500).json({ error: 'Failed to delete movie' }); // Surface as server error.
  }
});

app.listen(3000, () => {
  console.log('The express app is ready!'); // Confirm the server booted successfully.
});
