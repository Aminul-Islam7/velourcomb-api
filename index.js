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

app.get('/api/v1/services', async (req, res) => {
	const { category, search, sort, featured, page = 1, limit = 10 } = req.query;

	const searchableFields = ['title', 'slug', 'category', 'summary', 'description', 'highlights', 'steps', 'prepNotes', 'tags'];

	const pageNum = Math.max(1, parseInt(page, 10));
	const limitNum = Math.max(1, parseInt(limit, 10));

	const sortOptions = {
		price_asc: { hourlyRate: 1 },
		price_desc: { hourlyRate: -1 },
	};

	const sortQuery = sortOptions[sort] || { createdAt: -1 };

	const query = {};

	if (category) query.category = category;

	if (search) {
		const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const regex = new RegExp(escapedSearch, 'i');

		query.$or = searchableFields.map(field => ({ [field]: regex }));
	}

	try {
		if (featured) {
			query.featured = true;

			const featuredServices = await servicesCollection.find(query).sort(sortQuery).toArray();

			return res.status(200).json({
				data: featuredServices,
				success: true,
				totalCount: featuredServices.length,
				totalPages: Math.ceil(featuredServices.length / limitNum),
			});
		}

		const totalCount = await servicesCollection.countDocuments(query);
		const totalPages = Math.ceil(totalCount / limitNum);

		const skip = (pageNum - 1) * limitNum;
		const services = await servicesCollection.find(query).sort(sortQuery).skip(skip).limit(limitNum).toArray();

		res.status(200).json({
			data: services,
			success: true,
			totalCount,
			totalPages,
		});
	} catch (error) {
		console.error('Error fetching services:', error);
		res.status(500).json({ message: 'Failed to fetch services', error: 'Internal Server Error' });
	}
});
