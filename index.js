import 'dotenv/config';

import { MongoClient } from 'mongodb';
import cors from 'cors';
import express from 'express';

const app = express();
const PORT = process.env.PORT || 5000;
const mongoClient = new MongoClient(process.env.MONGODB_URI);
const db = mongoClient.db('setspace_prod');
const servicesCollection = db.collection('services');

app.use(cors());
app.use(express.json());

app.listen(PORT, () => {
	console.log(`Velour & Comb API server is running on port ${PORT}`);
});

async function connectToMongoDB() {
	try {
		await mongoClient.connect();
		console.log('Successfully connected to MongoDB!');
		return mongoClient;
	} catch (err) {
		console.dir(err);
	}
}

connectToMongoDB();
